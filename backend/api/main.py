import logging
import os
import re
import tempfile
from datetime import date
from pathlib import PurePosixPath

from dotenv import load_dotenv
from fastapi import Depends, FastAPI, File, HTTPException, Security, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import APIKeyHeader
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import JSONResponse as StarletteJSONResponse

import sys

# Add the backend directory to the Python path
backend_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.append(backend_dir)

from services.gemini_agent import GeminiClient
from pipelines.receipt_pipeline import ReceiptPipeline

# Load environment variables
load_dotenv()

logger = logging.getLogger(__name__)

# --- API Key Authentication ---
API_KEY = os.getenv("OLINLAB_API_KEY")
api_key_header = APIKeyHeader(name="X-API-Key", auto_error=False)


async def verify_api_key(api_key: str = Security(api_key_header)):
    """Verify API key if one is configured. Skip auth if no key is set (dev mode)."""
    if not API_KEY:
        return "dev-mode"
    if not api_key or api_key != API_KEY:
        raise HTTPException(status_code=403, detail="Invalid or missing API key")
    return api_key


# --- Rate Limiting ---
def get_real_ip(request: Request) -> str:
    forwarded = request.headers.get("X-Forwarded-For")
    if forwarded:
        return forwarded.split(",")[0].strip()
    return request.client.host if request.client else "unknown"


limiter = Limiter(key_func=get_real_ip)

# --- Daily Quota ---
class DailyQuota:
    def __init__(self, max_requests: int = 500):
        self.max_requests = max_requests
        self.count = 0
        self.reset_date = date.today()

    def check_and_increment(self) -> bool:
        if date.today() != self.reset_date:
            self.count = 0
            self.reset_date = date.today()
        if self.count >= self.max_requests:
            return False
        self.count += 1
        return True


daily_quota = DailyQuota(max_requests=500)


# --- Upload Size Middleware ---
class LimitUploadSizeMiddleware(BaseHTTPMiddleware):
    MAX_SIZE = 10 * 1024 * 1024  # 10MB

    async def dispatch(self, request: Request, call_next):
        content_length = request.headers.get("content-length")
        if content_length and int(content_length) > self.MAX_SIZE:
            return StarletteJSONResponse(
                status_code=413,
                content={"detail": "Request body too large. Maximum size is 10MB."},
            )
        return await call_next(request)


# --- Filename Sanitization ---
def sanitize_filename(filename: str) -> str:
    """Strip path components and limit to safe characters."""
    name = PurePosixPath(filename).name
    name = re.sub(r"[^\w.\-]", "_", name)
    return name[:100] if name else "upload"


# --- App Setup ---
app = FastAPI(
    title="Ollin Receipt Analyzer API",
    description="AI-powered receipt image analysis using Google Gemini",
    version="1.0.0",
)

app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# Upload size middleware (rejects before reading body)
app.add_middleware(LimitUploadSizeMiddleware)

# Configure CORS - hardened
is_dev = os.getenv("DEBUG", "false").lower() == "true"

ALLOWED_ORIGINS_PROD = [
    "https://olinlab.pages.dev",
    "https://olinlab.com",
    "https://www.olinlab.com",
]
ALLOWED_ORIGINS_DEV = [
    "http://localhost:3000",
    "http://localhost:9002",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS_PROD + (ALLOWED_ORIGINS_DEV if is_dev else []),
    allow_credentials=False,
    allow_methods=["POST", "GET"],
    allow_headers=["Content-Type", "X-API-Key"],
    max_age=3600,
)


@app.get("/")
async def root():
    return {"message": "Ollin Receipt Analyzer API", "status": "running"}


@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "receipt-analyzer"}


@app.post("/analyze-receipt")
@limiter.limit("10/hour;50/day")
async def analyze_receipt(
    request: Request,
    file: UploadFile = File(...),
    _api_key: str = Depends(verify_api_key),
):
    """Analyze a receipt image using the Gemini pipeline."""
    try:
        # Check daily quota
        if not daily_quota.check_and_increment():
            raise HTTPException(
                status_code=429,
                detail="Daily analysis limit reached. Please try again tomorrow.",
            )

        # Validate file type
        if not file.content_type or not file.content_type.startswith("image/"):
            raise HTTPException(
                status_code=400,
                detail="File must be an image (PNG, JPG, GIF, etc.)",
            )

        # Read file content
        file_content = await file.read()

        # Validate file size (defense-in-depth, middleware also checks)
        if len(file_content) > 10 * 1024 * 1024:
            raise HTTPException(
                status_code=400, detail="File size must be less than 10MB"
            )

        # Sanitize filename for temp file
        safe_name = sanitize_filename(file.filename or "upload")

        # Create temporary file
        with tempfile.NamedTemporaryFile(
            delete=False, suffix=f"_{safe_name}"
        ) as temp_file:
            temp_file.write(file_content)
            temp_file_path = temp_file.name

        try:
            # Create per-request pipeline to avoid race conditions
            gemini_agent = GeminiClient(
                model="gemini-2.5-flash-preview-05-20", temperature=0
            )
            pipeline = ReceiptPipeline(gemini_agent)

            result = pipeline.execute(file_path=temp_file_path)

            # Log usage
            client_ip = get_real_ip(request)
            logger.info(
                "Receipt analyzed: ip=%s file_size=%d success=True",
                client_ip,
                len(file_content),
            )

            return {"status": "success", "filename": file.filename, "result": result}

        finally:
            # Clean up temporary file
            if os.path.exists(temp_file_path):
                os.unlink(temp_file_path)

    except HTTPException:
        raise
    except Exception:
        logger.exception("Error analyzing receipt")
        raise HTTPException(
            status_code=500,
            detail="An error occurred while processing your receipt. Please try again.",
        )


if __name__ == "__main__":
    import uvicorn

    host = os.getenv("HOST", "localhost")
    port = int(os.getenv("PORT", 8000))
    debug = os.getenv("DEBUG", "True").lower() == "true"

    uvicorn.run("main:app", host=host, port=port, reload=debug)
