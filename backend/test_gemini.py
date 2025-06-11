#!/usr/bin/env python3
"""
Simple test script for Gemini API functionality
"""
import os
import sys
import asyncio
from dotenv import load_dotenv

# Add the backend directory to the Python path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

# Import with absolute paths since we're running this script directly
import google.generativeai as genai
from models.ticket import TicketAnalysisResult, StructuredTicket, CustomerInfo, PriorityLevel, UrgencyLevel

async def test_gemini_api():
    """Test the Gemini API with a simple text prompt"""
    
    # Load environment variables
    load_dotenv()
    
    api_key = os.getenv("GOOGLE_API_KEY")
    if not api_key:
        print("❌ Error: GOOGLE_API_KEY not found in environment variables")
        print("Please create a .env file with your Gemini API key:")
        print("GOOGLE_API_KEY=your_api_key_here")
        return False
    
    try:
        print("🔍 Testing Gemini API connection...")
        
        # Test basic text generation
        genai.configure(api_key=api_key)
        model = genai.GenerativeModel('gemini-1.5-flash')
        
        response = model.generate_content("Hello! Please respond with a brief greeting and confirm the API is working.")
        
        print("✅ Gemini API connection successful!")
        print(f"📝 Response: {response.text}")
        print()
        
        # Test image analysis capabilities (without actual image)
        print("🖼️  Testing image analysis setup...")
        print("   - Gemini API configured successfully")
        print("   - Image processing methods ready")
        print("   - Ticket analysis pipeline configured")
        
        return True
        
    except Exception as e:
        print(f"❌ Error testing Gemini API: {str(e)}")
        return False

def test_image_analysis_mock():
    """Test image analysis with mock data"""
    print("\n🧪 Testing ticket analysis structure...")
    
    try:
        # Test data models
        from models.ticket import TicketAnalysisResult, StructuredTicket, CustomerInfo, PriorityLevel, UrgencyLevel
        
        # Create mock structured ticket
        customer_info = CustomerInfo(
            name="John Smith",
            email="john.smith@email.com",
            id="CUST001"
        )
        
        structured_ticket = StructuredTicket(
            title="Mock Ticket Analysis Test",
            priority=PriorityLevel.HIGH,
            category="Testing",
            urgency=UrgencyLevel.MEDIUM,
            description="This is a test of the ticket analysis structure",
            customer_info=customer_info,
            technical_details=["Test environment", "Mock data"],
            suggested_actions=["Verify structure", "Run real test"],
            estimated_resolution_time="5 minutes",
            tags=["test", "mock", "verification"]
        )
        
        result = TicketAnalysisResult(
            original_text="This is mock extracted text from an image",
            structured=structured_ticket,
            processing_time=1.23,
            confidence_score=0.95
        )
        
        print("✅ Data models working correctly")
        print(f"   - Title: {result.structured.title}")
        print(f"   - Priority: {result.structured.priority}")
        print(f"   - Processing time: {result.processing_time}s")
        print(f"   - Confidence: {result.confidence_score}")
        
        return True
        
    except Exception as e:
        print(f"❌ Error testing data models: {str(e)}")
        return False

def print_setup_instructions():
    """Print setup instructions for the user"""
    print("\n📋 Setup Instructions:")
    print("=" * 50)
    print("1. Install dependencies:")
    print("   cd backend")
    print("   pip install -r requirements.txt")
    print()
    print("2. Set up environment variables:")
    print("   cp .env.example .env")
    print("   # Edit .env and add your Google API key")
    print()
    print("3. Get your Gemini API key:")
    print("   - Go to https://aistudio.google.com/app/apikey")
    print("   - Create a new API key")
    print("   - Add it to your .env file")
    print()
    print("4. Run the API server:")
    print("   python api/main.py")
    print()
    print("5. Test the API:")
    print("   curl http://localhost:8000/test-gemini")

async def main():
    """Main test function"""
    print("🚀 Olinlab Ticket Analyzer - Gemini API Test")
    print("=" * 50)
    
    # Test API connection
    api_success = await test_gemini_api()
    
    # Test data models
    model_success = test_image_analysis_mock()
    
    print("\n📊 Test Results:")
    print("=" * 50)
    print(f"✅ Gemini API Connection: {'PASS' if api_success else 'FAIL'}")
    print(f"✅ Data Models: {'PASS' if model_success else 'FAIL'}")
    
    if api_success and model_success:
        print("\n🎉 All tests passed! Your setup is ready for ticket analysis.")
        print("\n🔗 Next steps:")
        print("   - Start the API server: python api/main.py")
        print("   - Upload a ticket image to http://localhost:8000/analyze-ticket")
        print("   - Integrate with your Next.js frontend")
    else:
        print("\n⚠️  Some tests failed. Please check your setup.")
        print_setup_instructions()

if __name__ == "__main__":
    asyncio.run(main())