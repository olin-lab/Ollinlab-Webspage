from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import os
from dotenv import load_dotenv
import sys

# Add the backend directory to the Python path
backend_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.append(backend_dir)

from services.gemini_service import GeminiService
from models.ticket import TicketAnalysisResult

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

# Initialize Gemini service
GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY")
if not GOOGLE_API_KEY:
    raise ValueError("GOOGLE_API_KEY environment variable is required")

gemini_service = GeminiService(GOOGLE_API_KEY)

@app.get("/")
async def root():
    return {"message": "Olinlab Ticket Analyzer API", "status": "running"}

@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "ticket-analyzer"}

@app.post("/analyze-ticket", response_model=TicketAnalysisResult)
async def analyze_ticket(file: UploadFile = File(...)):
    """
    Analyze a ticket image and return structured data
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
        
        # Analyze the image
        result = gemini_service.analyze_ticket_image(file_content)
        
        return result
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Internal server error: {str(e)}"
        )

@app.post("/describe-image")
async def describe_image(file: UploadFile = File(...)):
    """
    Simple image description endpoint for testing Gemini Vision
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
        
        # Use Gemini to describe the image
        import google.generativeai as genai
        from PIL import Image
        import io
        
        genai.configure(api_key=GOOGLE_API_KEY)
        model = genai.GenerativeModel('gemini-1.5-flash')
        
        # Convert to PIL Image
        image = Image.open(io.BytesIO(file_content))
        
        # Simple description prompt
        prompt = "Describe this image in detail. What do you see?"
        
        response = model.generate_content([prompt, image])
        
        return {
            "status": "success",
            "filename": file.filename,
            "size_mb": round(len(file_content) / 1024 / 1024, 2),
            "description": response.text
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Error processing image: {str(e)}"
        )

@app.post("/test-gemini")
async def test_gemini_connection():
    """
    Test endpoint to verify Gemini API connection
    """
    try:
        # Simple test with text generation
        import google.generativeai as genai
        genai.configure(api_key=GOOGLE_API_KEY)
        model = genai.GenerativeModel('gemini-1.5-flash')
        
        response = model.generate_content("Say 'Hello from Gemini API!'")
        
        return {
            "status": "success",
            "message": "Gemini API connection successful",
            "response": response.text
        }
        
    except Exception as e:
        return JSONResponse(
            status_code=500,
            content={
                "status": "error", 
                "message": f"Gemini API connection failed: {str(e)}"
            }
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