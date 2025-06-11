from pydantic import BaseModel
from typing import List, Optional
from enum import Enum

class PriorityLevel(str, Enum):
    LOW = "Low"
    MEDIUM = "Medium"
    HIGH = "High"
    CRITICAL = "Critical"

class UrgencyLevel(str, Enum):
    LOW = "Low"
    MEDIUM = "Medium"
    HIGH = "High"

class CustomerInfo(BaseModel):
    name: Optional[str] = None
    email: Optional[str] = None
    id: Optional[str] = None

class StructuredTicket(BaseModel):
    title: str
    priority: PriorityLevel
    category: str
    urgency: UrgencyLevel
    description: str
    customer_info: CustomerInfo
    technical_details: List[str]
    suggested_actions: List[str]
    estimated_resolution_time: str
    tags: List[str]

class TicketAnalysisResult(BaseModel):
    original_text: str
    structured: StructuredTicket
    processing_time: float
    confidence_score: float