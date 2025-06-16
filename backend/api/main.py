from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import os
from dotenv import load_dotenv
import sys
from pathlib import Path
import tempfile
import shutil

# Add the backend directory to the Python path
backend_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.append(backend_dir)

from services.gemini_agent import GeminiClient
from pipelines.receipt_pipeline import ReceiptPipeline

# Load environment variables
load_dotenv()

app = FastAPI(
    title="Olinlab Receipt Analyzer API",
    description="AI-powered receipt image analysis using Google Gemini",
    version="1.0.0"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000", 
        "http://localhost:9002",
        "https://olinlab.pages.dev",  # Cloudflare Pages
        "https://cffb7d4e.olinlab.pages.dev",  # Cloudflare Pages alternate
        "https://olinlab.com",  # Your custom domain
        "https://www.olinlab.com"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

gemini_agent = GeminiClient(
    model="gemini-2.5-flash-preview-05-20", 
    temperature=0
)
receipt_pipeline = ReceiptPipeline(gemini_agent)

@app.get("/")
async def root():
    return {"message": "Olinlab Receipt Analyzer API", "status": "running"}

@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "receipt-analyzer"}

@app.post("/analyze-receipt")
async def analyze_receipt(file: UploadFile = File(...)):
    """
    Analyze a receipt using the new pipeline structure
    """
    try:
        # Validate file type
        if not file.content_type or not file.content_type.startswith('image/'):
            raise HTTPException(
                status_code=400, 
                detail="File must be an image (PNG, JPG, GIF, etc.)"
            )
        
        # Read file content
        file_content = await file.read()
        
        # Validate file size (10MB limit)
        if len(file_content) > 10 * 1024 * 1024:
            raise HTTPException(
                status_code=400,
                detail="File size must be less than 10MB"
            )
        
        # Create temporary file
        with tempfile.NamedTemporaryFile(delete=False, suffix=f"_{file.filename}") as temp_file:
            temp_file.write(file_content)
            temp_file_path = temp_file.name
            print("###############################################################################################################################################")
            print(temp_file_path)
        
        try:
            # Process the document using the pipeline
            result = receipt_pipeline.execute(
                file_path=temp_file_path,
            )
            
            return {
                "status": "success",
                "filename": file.filename,
                "result": result
            }
            
        finally:
            # Clean up temporary file
            if os.path.exists(temp_file_path):
                os.unlink(temp_file_path)
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Error analyzing receipt: {str(e)}"
        )

if __name__ == "__main__":
    import uvicorn
    
    host = os.getenv("HOST", "localhost")
    port = int(os.getenv("PORT", 8000))
    debug = os.getenv("DEBUG", "True").lower() == "true"
    
    uvicorn.run(
        "main:app", 
        host=host, 
        port=port, 
        reload=debug
    )