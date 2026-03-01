from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone
import secrets
import string

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Status options
VALID_STATUSES = ["Pending", "In Transit", "Out for Delivery", "Delivered", "Exception"]


def generate_tracking_number():
    """Generate a tracking number like FCX-XXXX-XXXX-XXXX"""
    chars = string.ascii_uppercase + string.digits
    segments = [''.join(secrets.choice(chars) for _ in range(4)) for _ in range(3)]
    return f"FCX-{'-'.join(segments)}"


# Pydantic Models
class ShipmentHistoryItem(BaseModel):
    status: str
    location: str
    timestamp: str
    description: str


class ShipmentBase(BaseModel):
    sender_name: str
    sender_address: str
    sender_city: str
    sender_country: str
    recipient_name: str
    recipient_address: str
    recipient_city: str
    recipient_country: str
    package_weight: float
    package_description: str
    status: str = "Pending"
    current_location: str = ""
    estimated_delivery: Optional[str] = None


class ShipmentCreate(ShipmentBase):
    pass


class ShipmentUpdate(BaseModel):
    sender_name: Optional[str] = None
    sender_address: Optional[str] = None
    sender_city: Optional[str] = None
    sender_country: Optional[str] = None
    recipient_name: Optional[str] = None
    recipient_address: Optional[str] = None
    recipient_city: Optional[str] = None
    recipient_country: Optional[str] = None
    package_weight: Optional[float] = None
    package_description: Optional[str] = None
    status: Optional[str] = None
    current_location: Optional[str] = None
    estimated_delivery: Optional[str] = None


class Shipment(ShipmentBase):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    tracking_number: str = Field(default_factory=generate_tracking_number)
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    updated_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    history: List[ShipmentHistoryItem] = []


class AddHistoryItem(BaseModel):
    status: str
    location: str
    description: str


# API Routes
@api_router.get("/")
async def root():
    return {"message": "Flagship Couriers API"}


@api_router.get("/shipments", response_model=List[Shipment])
async def get_all_shipments():
    """Get all shipments (admin)"""
    shipments = await db.shipments.find({}, {"_id": 0}).to_list(1000)
    return shipments


@api_router.get("/shipments/{shipment_id}", response_model=Shipment)
async def get_shipment(shipment_id: str):
    """Get a single shipment by ID"""
    shipment = await db.shipments.find_one({"id": shipment_id}, {"_id": 0})
    if not shipment:
        raise HTTPException(status_code=404, detail="Shipment not found")
    return shipment


@api_router.get("/track/{tracking_number}", response_model=Shipment)
async def track_shipment(tracking_number: str):
    """Track a shipment by tracking number"""
    shipment = await db.shipments.find_one(
        {"tracking_number": tracking_number.upper()}, 
        {"_id": 0}
    )
    if not shipment:
        raise HTTPException(status_code=404, detail="Shipment not found")
    return shipment


@api_router.post("/shipments", response_model=Shipment)
async def create_shipment(shipment_data: ShipmentCreate):
    """Create a new shipment"""
    if shipment_data.status not in VALID_STATUSES:
        raise HTTPException(status_code=400, detail=f"Invalid status. Must be one of: {VALID_STATUSES}")
    
    shipment = Shipment(**shipment_data.model_dump())
    
    # Add initial history entry
    initial_history = ShipmentHistoryItem(
        status=shipment.status,
        location=shipment.current_location or shipment.sender_city,
        timestamp=datetime.now(timezone.utc).isoformat(),
        description=f"Shipment created - {shipment.status}"
    )
    shipment.history = [initial_history]
    shipment.current_location = shipment.current_location or shipment.sender_city
    
    doc = shipment.model_dump()
    await db.shipments.insert_one(doc)
    
    return shipment


@api_router.put("/shipments/{shipment_id}", response_model=Shipment)
async def update_shipment(shipment_id: str, update_data: ShipmentUpdate):
    """Update a shipment"""
    existing = await db.shipments.find_one({"id": shipment_id}, {"_id": 0})
    if not existing:
        raise HTTPException(status_code=404, detail="Shipment not found")
    
    update_dict = {k: v for k, v in update_data.model_dump().items() if v is not None}
    
    if "status" in update_dict and update_dict["status"] not in VALID_STATUSES:
        raise HTTPException(status_code=400, detail=f"Invalid status. Must be one of: {VALID_STATUSES}")
    
    update_dict["updated_at"] = datetime.now(timezone.utc).isoformat()
    
    await db.shipments.update_one({"id": shipment_id}, {"$set": update_dict})
    
    updated = await db.shipments.find_one({"id": shipment_id}, {"_id": 0})
    return updated


@api_router.post("/shipments/{shipment_id}/history", response_model=Shipment)
async def add_history_item(shipment_id: str, history_data: AddHistoryItem):
    """Add a history item to a shipment"""
    existing = await db.shipments.find_one({"id": shipment_id}, {"_id": 0})
    if not existing:
        raise HTTPException(status_code=404, detail="Shipment not found")
    
    if history_data.status not in VALID_STATUSES:
        raise HTTPException(status_code=400, detail=f"Invalid status. Must be one of: {VALID_STATUSES}")
    
    new_history = ShipmentHistoryItem(
        status=history_data.status,
        location=history_data.location,
        timestamp=datetime.now(timezone.utc).isoformat(),
        description=history_data.description
    )
    
    await db.shipments.update_one(
        {"id": shipment_id},
        {
            "$push": {"history": new_history.model_dump()},
            "$set": {
                "status": history_data.status,
                "current_location": history_data.location,
                "updated_at": datetime.now(timezone.utc).isoformat()
            }
        }
    )
    
    updated = await db.shipments.find_one({"id": shipment_id}, {"_id": 0})
    return updated


@api_router.delete("/shipments/{shipment_id}")
async def delete_shipment(shipment_id: str):
    """Delete a shipment"""
    result = await db.shipments.delete_one({"id": shipment_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Shipment not found")
    return {"message": "Shipment deleted successfully"}


@api_router.get("/statuses")
async def get_statuses():
    """Get all valid statuses"""
    return {"statuses": VALID_STATUSES}


# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
