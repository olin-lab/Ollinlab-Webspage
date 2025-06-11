import google.generativeai as genai
import json
import time
from PIL import Image
import io
import base64
from typing import Dict, Any
import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from models.ticket import TicketAnalysisResult, StructuredTicket, CustomerInfo, PriorityLevel, UrgencyLevel

class GeminiService:
    def __init__(self, api_key: str):
        genai.configure(api_key=api_key)
        self.model = genai.GenerativeModel('gemini-1.5-flash')
    
    def analyze_ticket_image(self, image_data: bytes) -> TicketAnalysisResult:
        """
        Analyze a ticket image using Gemini Vision API
        """
        start_time = time.time()
        
        try:
            # Convert image data to PIL Image
            image = Image.open(io.BytesIO(image_data))
            
            # Create the prompt for ticket analysis
            prompt = """
            Analyze this support ticket image and extract all relevant information. 
            Return a JSON response with the following structure:

            {
                "title": "Brief title summarizing the issue",
                "priority": "Low|Medium|High|Critical",
                "category": "Category of the issue (e.g., Technical Support, Billing, Account)",
                "urgency": "Low|Medium|High",
                "description": "Clear description of the issue",
                "customer_info": {
                    "name": "Customer name if found",
                    "email": "Customer email if found", 
                    "id": "Customer ID if found"
                },
                "technical_details": ["List of technical details found"],
                "suggested_actions": ["List of suggested resolution steps"],
                "estimated_resolution_time": "Estimated time to resolve",
                "tags": ["relevant", "tags", "for", "categorization"],
                "extracted_text": "Full text extracted from the image"
            }

            Please be thorough in extracting all text and information from the image.
            If certain fields are not available, use reasonable defaults or leave them empty.
            """
            
            # Generate content using Gemini
            response = self.model.generate_content([prompt, image])
            
            # Parse the response
            response_text = response.text.strip()
            
            # Clean up the response to extract JSON
            if response_text.startswith('```json'):
                response_text = response_text[7:-3]
            elif response_text.startswith('```'):
                response_text = response_text[3:-3]
                
            try:
                parsed_data = json.loads(response_text)
            except json.JSONDecodeError:
                # Fallback parsing if JSON is malformed
                parsed_data = self._create_fallback_response(response_text)
            
            # Calculate processing time
            processing_time = time.time() - start_time
            
            # Create structured response
            customer_info = CustomerInfo(
                name=parsed_data.get("customer_info", {}).get("name"),
                email=parsed_data.get("customer_info", {}).get("email"),
                id=parsed_data.get("customer_info", {}).get("id")
            )
            
            structured_ticket = StructuredTicket(
                title=parsed_data.get("title", "Support Ticket"),
                priority=PriorityLevel(parsed_data.get("priority", "Medium")),
                category=parsed_data.get("category", "General Support"),
                urgency=UrgencyLevel(parsed_data.get("urgency", "Medium")),
                description=parsed_data.get("description", "No description available"),
                customer_info=customer_info,
                technical_details=parsed_data.get("technical_details", []),
                suggested_actions=parsed_data.get("suggested_actions", []),
                estimated_resolution_time=parsed_data.get("estimated_resolution_time", "Unknown"),
                tags=parsed_data.get("tags", [])
            )
            
            result = TicketAnalysisResult(
                original_text=parsed_data.get("extracted_text", "Could not extract text"),
                structured=structured_ticket,
                processing_time=processing_time,
                confidence_score=0.95  # Mock confidence score
            )
            
            return result
            
        except Exception as e:
            # Return error response
            processing_time = time.time() - start_time
            return self._create_error_response(str(e), processing_time)
    
    def _create_fallback_response(self, response_text: str) -> Dict[str, Any]:
        """Create a fallback response when JSON parsing fails"""
        return {
            "title": "Ticket Analysis",
            "priority": "Medium",
            "category": "General Support", 
            "urgency": "Medium",
            "description": "Analysis completed but could not parse structured data",
            "customer_info": {"name": None, "email": None, "id": None},
            "technical_details": [],
            "suggested_actions": ["Review ticket manually"],
            "estimated_resolution_time": "Unknown",
            "tags": ["needs-review"],
            "extracted_text": response_text
        }
    
    def _create_error_response(self, error_message: str, processing_time: float) -> TicketAnalysisResult:
        """Create an error response"""
        customer_info = CustomerInfo()
        
        structured_ticket = StructuredTicket(
            title="Analysis Error",
            priority=PriorityLevel.MEDIUM,
            category="System Error",
            urgency=UrgencyLevel.LOW,
            description=f"Error occurred during analysis: {error_message}",
            customer_info=customer_info,
            technical_details=[],
            suggested_actions=["Retry analysis", "Contact support"],
            estimated_resolution_time="N/A",
            tags=["error", "needs-retry"]
        )
        
        return TicketAnalysisResult(
            original_text=f"Error: {error_message}",
            structured=structured_ticket,
            processing_time=processing_time,
            confidence_score=0.0
        )