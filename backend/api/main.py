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
from pipelines.ticket_pipeline import TicketPipeline

# Load environment variables
load_dotenv()

app = FastAPI(
    title="Olinlab Ticket Analyzer API",
    description="AI-powered ticket image analysis using Google Gemini",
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

# Initialize Gemini agent and pipeline
GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY")
if not GOOGLE_API_KEY:
    raise ValueError("GOOGLE_API_KEY environment variable is required")

gemini_agent = GeminiClient(
    model="gemini-2.5-flash-preview-05-20", 
    temperature=0.1
)
notice_pipeline = TicketPipeline(gemini_agent)

@app.get("/")
async def root():
    return {"message": "Olinlab Ticket Analyzer API", "status": "running"}

@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "ticket-analyzer"}

@app.post("/analyze-ticket")
async def analyze_ticket(file: UploadFile = File(...)):
    """
    Analyze a ticket using the new pipeline structure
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
        
        try:
            # Create output directory
            output_dir = Path(backend_dir) / "outputs"
            output_dir.mkdir(exist_ok=True)
            
            # Process the document using the pipeline
            result = notice_pipeline.execute(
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
            detail=f"Error analyzing ticket: {str(e)}"
        )

@app.post("/describe-image")
async def describe_image(file: UploadFile = File(...)):
    """
    Simple image description endpoint for frontend compatibility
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
        
        try:
            # Process the image using the agent directly for simple description
            result = gemini_agent.process_file(
                file_path=temp_file_path,
                prompt="Analyze this image and describe what you see. If this appears to be a support ticket or help request, extract the key information.",
                mode='normal'
            )
            
            return {
                "status": "success",
                "filename": file.filename,
                "size_mb": round(len(file_content) / 1024 / 1024, 2),
                "description": result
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
            detail=f"Error processing image: {str(e)}"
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