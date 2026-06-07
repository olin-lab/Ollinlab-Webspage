import os
from pathlib import Path
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# API Keys
GEMINI_API_KEY = os.getenv("GOOGLE_API_KEY")

# Default settings
DEFAULT_TIMEOUT = 30  # seconds
DEFAULT_MAX_RETRIES = 2

# Paths
MAIN_DIR = Path(__file__).parent