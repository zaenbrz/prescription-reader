# main.py

from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pipeline import process_prescription, ocr_process_nanonets
import uvicorn

app = FastAPI()

# Allow frontend to connect
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Change to frontend domain in prod
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.post("/extract-prescription")
async def extract_prescription(file: UploadFile = File(...)):
    try:
        file_bytes = await file.read()
        result = process_prescription(file_bytes)
        print("📤 Final result to Swagger:", result)
        return result
    except Exception as e:
        print("❌ Exception:", e)
        return {"error": str(e)}


@app.post("/ocr_nanonets")
async def ocr_nanonets(file: UploadFile = File(...)):
    try:
        file_bytes = await file.read()
        result = ocr_process_nanonets(file_bytes)
        print("📤 Final result to Swagger:", result)
        return result
    except Exception as e:
        print("❌ Exception:", e)
        return {"error": str(e)}

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
