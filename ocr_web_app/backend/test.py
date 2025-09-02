from pipeline import process_prescription

if __name__ == "__main__":
    image_path = "/home/intern06/Documents/ocr_web_app/backend/image13.jpeg"
    
    with open(image_path, "rb") as f:
        file_bytes = f.read()  # Read the image as bytes
    
    result = process_prescription(file_bytes)
    print(result)
