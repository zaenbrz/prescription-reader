# pipeline.py

# Standard Library
import base64
import json
from pathlib import Path
from openai import OpenAI
from io import BytesIO
import re

# Third-Party Libraries
import requests
from bs4 import BeautifulSoup
from PIL import Image

# LangChain & AI
from langchain_community.llms import Ollama
from langchain.prompts import PromptTemplate
from langchain.chains import LLMChain
from langchain.agents import Tool, initialize_agent
from langchain.agents.agent_types import AgentType
from langchain_core.prompts import ChatPromptTemplate


# === Client setup ===
client = OpenAI(
    base_url="http://localhost:11434/v1",
    api_key="ollama"
)


def encode_image_file(file):
    file.seek(0)  
    return base64.b64encode(file.read()).decode("utf-8")


def extract_json_from_text(text: str) -> str:
    """
    Extracts the first JSON object from a text response.
    """
    match = re.search(r"{[\s\S]*?}", text)
    if match:
        return match.group(0)
    return text  # fallback if nothing found



def run_ocr_pipeline(base64_image: str) -> str:
    def run_model(model_name):
        response = client.chat.completions.create(
            model=model_name,
            messages=[
                {
                    "role": "user",
                    "content": [
                        {"type": "text", "text": "Extract text from this doctor's prescription."},
                        {"type": "image_url", "image_url": {"url": f"data:image/jpeg;base64,{base64_image}"}}
                    ]
                }
            ]
        )
        return response.choices[0].message.content.strip()
    
    text = run_model("benhaotang/Nanonets-OCR-s")
    print(text)
    if text and len(text.split()) > 3:
        return text


def structure_prescription_text(ocr_text: str) -> dict:
    prompt = PromptTemplate(
        input_variables=["ocr_text"],
        template= """
        You are a highly skilled medical assistant trained to read and interpret doctor prescriptions, including handwritten or OCR-scanned text.

        Your task is to extract structured information from the given prescription text. Carefully identify all prescribed medications — there may be more than one.

        Follow these instructions strictly:
        - If any field is missing or unclear, set its value to "Unknown".
        - Do not include any explanations, headers, or formatting outside the JSON.
        - Return ONLY valid JSON. No markdown. No extra text.

        Text:
        {ocr_text}

        Respond only with JSON in the following format:
        {{
        "Doctor Name": "Unknown",
        "Patient Name": "Unknown",
        "Date": "Unknown",
        "Diagnosis": "Unknown",
        "Medications": [
        {{
        "Name": "Unknown",
        "Dosage": "Unknown",
        "Frequency": "Unknown",
        "Duration": "Unknown"
        }}
        ],
        "Notes": "Unknown"
        }}"""
    )
    
    llm = Ollama(model="llama3.2:latest")
    llm_chain = LLMChain(llm=llm, prompt=prompt)

    response = llm_chain.run({"ocr_text": ocr_text}).strip()
    print("\n==== LLM Raw Response ====\n", response)

    # ✅ Clean up markdown/code block
    if "```" in response:
        for part in response.split("```"):
            part = part.strip()
            if part.startswith("{") and part.endswith("}"):
                response = part
                break

    # ✅ Try to extract JSON portion using regex
    match = re.search(r'{[\s\S]*}', response)
    if match:
        json_str = match.group()
        # ✅ Fix malformed unicode
        json_str = re.sub(r'\\u(?![0-9a-fA-F]{4})', r'\\\\u', json_str)

        try:
            return json.loads(json_str)
        except json.JSONDecodeError as e:
            print("❌ JSON decode failed:", e)
            return {"error": f"Invalid JSON from LLM: {str(e)}"}
    else:
        print("❌ No JSON found in LLM response")
        return {"error": "No valid JSON detected in response"}




def duckduckgo_search(query, num_results=5):
    headers = {"User-Agent": "Mozilla/5.0"}
    url = f"https://html.duckduckgo.com/html/?q={query}"
    response = requests.get(url, headers=headers)
    soup = BeautifulSoup(response.text, "html.parser")

    results = []
    links = soup.select("div.result.results_links_deep.web-result")
    for result in links[:num_results]:
        try:
            title = result.select_one("a.result__a").get_text(strip=True)
            snippet = result.select_one("a.result__snippet").get_text(strip=True)
            results.append(f"{title}: {snippet}")
        except:
            continue
    return "\n".join(results)

def enrich_medications(parsed_json):
    llm = Ollama(model="llama3.2:latest")
    search_tool = Tool(
        name="DuckDuckGoSearch",
        func=duckduckgo_search,
        description="Useful for searching medicine details."
    )

    agent = initialize_agent(
        tools=[search_tool],
        llm=llm,
        agent=AgentType.ZERO_SHOT_REACT_DESCRIPTION,
        verbose=False
    )

    enriched = []
    for med in parsed_json["Medications"]:
        raw_name = med.get("Name", "Unknown")
        prompt = f"""
Determine whether the medicine name "{raw_name}" is correct or misspelled.

If it appears to be misspelled, use the DuckDuckGoSearch tool to find the correct or likely intended medicine name(s), and list the top 3–5 possibilities.

If the name is already correct, return a list with only the original name.

Your output should be only a comma-separated list of names. Do not include any explanation or reasoning — just the list.
"""
        suggestions = agent.run(prompt)
        print("Response of 2nd pass", suggestions)
        suggestions_list = [s.strip() for s in suggestions.split(",") if s.strip()]

        enriched.append({
            "Name": raw_name,
            "Name Suggestions": suggestions_list,
            "Dosage": med.get("Dosage", "Unknown"),
            "Frequency": med.get("Frequency", "Unknown"),
            "Duration": med.get("Duration", "Unknown")
        })

    parsed_json["Medications"] = enriched
    return parsed_json

def process_prescription(file_bytes: bytes) -> dict:
    file_obj = BytesIO(file_bytes)  # Create a file-like object from bytes
    base64_image = encode_image_file(file_obj)
    ocr_text = run_ocr_pipeline(base64_image)
    structured = structure_prescription_text(ocr_text)
    enriched = enrich_medications(structured)
    return enriched


def ocr_process_nanonets(file_bytes: bytes) -> dict:
    file_obj = BytesIO(file_bytes)  
    base64_image = encode_image_file(file_obj)
    ocr_text = run_ocr_pipeline(base64_image)
    return ocr_text
