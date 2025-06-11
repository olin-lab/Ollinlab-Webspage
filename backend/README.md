# Olinlab Ticket Analyzer Backend

Python backend for AI-powered ticket image analysis using Google Gemini API.

## Features

- 🖼️ **Image Analysis**: Extract text from ticket screenshots using Gemini Vision API
- 🤖 **AI Processing**: Intelligent ticket structuring and categorization
- 📊 **Structured Output**: JSON response with priority, category, customer info, and action items
- 🚀 **FastAPI**: High-performance REST API with automatic documentation
- 🔒 **Validation**: File type, size, and content validation

## Quick Start

### 1. Install Dependencies

```bash
cd backend
pip install -r requirements.txt
```

### 2. Set Up Environment

```bash
# Copy environment template
cp .env.example .env

# Edit .env and add your Gemini API key
GOOGLE_API_KEY=your_gemini_api_key_here
```

### 3. Get Gemini API Key

1. Go to [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Create a new API key
3. Add it to your `.env` file

### 4. Test the Setup

```bash
python test_gemini.py
```

### 5. Start the API Server

```bash
python api/main.py
```

The API will be available at `http://localhost:8000`

## API Endpoints

### `POST /analyze-ticket`

Upload and analyze a ticket image.

**Request:**
- Method: `POST`
- Content-Type: `multipart/form-data`
- Body: Image file (PNG, JPG, GIF, BMP, WebP)

**Response:**
```json
{
  "original_text": "Extracted text from image...",
  "structured": {
    "title": "Login Issues with Mobile App",
    "priority": "High",
    "category": "Technical Support",
    "urgency": "High",
    "description": "User experiencing authentication failures",
    "customer_info": {
      "name": "John Smith",
      "email": "john.smith@email.com",
      "id": "CUST001"
    },
    "technical_details": ["iPhone 12 Pro", "iOS 16.1", "App version 2.1.4"],
    "suggested_actions": ["Reset password", "Clear app cache"],
    "estimated_resolution_time": "2-4 hours",
    "tags": ["authentication", "mobile", "urgent"]
  },
  "processing_time": 2.34,
  "confidence_score": 0.95
}
```

### `GET /test-gemini`

Test Gemini API connection.

### `GET /health`

Health check endpoint.

## Project Structure

```
backend/
├── api/
│   └── main.py              # FastAPI application
├── services/
│   └── gemini_service.py    # Gemini API integration
├── models/
│   └── ticket.py           # Pydantic data models
├── utils/                  # Utility functions
├── tests/                  # Test files
├── requirements.txt        # Python dependencies
├── .env.example           # Environment template
└── test_gemini.py         # API test script
```

## Integration with Frontend

The backend is designed to work with the Next.js frontend. Update your frontend's ticket upload handler:

```typescript
const handleTicketUpload = async (imageFile: File) => {
  const formData = new FormData();
  formData.append('file', imageFile);
  
  const response = await fetch('http://localhost:8000/analyze-ticket', {
    method: 'POST',
    body: formData,
  });
  
  const result = await response.json();
  // Handle the structured ticket data
};
```

## Development

### Testing

```bash
# Run the test script
python test_gemini.py

# Test specific endpoint
curl -X POST "http://localhost:8000/analyze-ticket" \
     -F "file=@path/to/ticket/image.png"
```

### API Documentation

When the server is running, view automatic API documentation at:
- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `GOOGLE_API_KEY` | Your Gemini API key | Yes |
| `HOST` | Server host (default: localhost) | No |
| `PORT` | Server port (default: 8000) | No |
| `DEBUG` | Enable debug mode (default: True) | No |

## Error Handling

The API includes comprehensive error handling for:
- Invalid file types
- File size limits (10MB)
- API connection issues
- Image processing errors
- JSON parsing failures

All errors return structured JSON responses with appropriate HTTP status codes.