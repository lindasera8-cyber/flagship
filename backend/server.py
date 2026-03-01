from fastapi import FastAPI, APIRouter, HTTPException, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid
import secrets
import string
from datetime import datetime, timezone, timedelta
import jwt
from passlib.context import CryptContext

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT Configuration
JWT_SECRET = os.environ.get('JWT_SECRET', 'default-secret-key')
JWT_ALGORITHM = os.environ.get('JWT_ALGORITHM', 'HS256')
JWT_EXPIRATION_HOURS = int(os.environ.get('JWT_EXPIRATION_HOURS', 24))

# Password hashing
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# Security
security = HTTPBearer()

# Create the main app
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Valid options
VALID_STATUSES = ["Pending", "In Transit", "Out for Delivery", "Delivered", "Exception"]
VALID_SHIPPING_METHODS = ["Air", "Sea", "Road"]


def generate_tracking_number():
    """Generate a tracking number like FCX-XXXX-XXXX-XXXX"""
    chars = string.ascii_uppercase + string.digits
    segments = [''.join(secrets.choice(chars) for _ in range(4)) for _ in range(3)]
    return f"FCX-{'-'.join(segments)}"


def hash_password(password: str) -> str:
    """Hash a password"""
    return pwd_context.hash(password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify a password against its hash"""
    return pwd_context.verify(plain_password, hashed_password)


def create_access_token(data: dict) -> str:
    """Create a JWT access token"""
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(hours=JWT_EXPIRATION_HOURS)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, JWT_SECRET, algorithm=JWT_ALGORITHM)


def decode_access_token(token: str) -> dict:
    """Decode a JWT access token"""
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        return payload
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token has expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")


async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    """Get the current authenticated user"""
    token = credentials.credentials
    payload = decode_access_token(token)
    user_id = payload.get("sub")
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    user = await db.users.find_one({"id": user_id}, {"_id": 0, "password": 0})
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    return user


async def get_admin_user(current_user: dict = Depends(get_current_user)):
    """Verify that the current user has admin role"""
    if current_user.get("role") != "admin":
        raise HTTPException(
            status_code=403, 
            detail="Access denied. Admin privileges required."
        )
    return current_user


# Valid roles
VALID_ROLES = ["admin", "user"]


# Auth Models
class UserRegister(BaseModel):
    email: str
    password: str
    name: str
    role: str = "user"  # Default to regular user, admin must be set explicitly


class UserLogin(BaseModel):
    email: str
    password: str


class UserResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str
    email: str
    name: str
    role: str
    created_at: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


# Pydantic Models
class ShipmentBase(BaseModel):
    sender_name: str
    receiver_name: str
    receiver_address: str
    origin_country: str
    destination_country: str
    current_location: str = ""
    shipment_status: str = "Pending"
    shipment_weight: float = 0.0
    shipping_method: str = "Air"
    estimated_delivery_date: Optional[str] = None
    shipment_history: str = ""


class ShipmentCreate(ShipmentBase):
    tracking_number: Optional[str] = None


class ShipmentUpdate(BaseModel):
    sender_name: Optional[str] = None
    receiver_name: Optional[str] = None
    receiver_address: Optional[str] = None
    origin_country: Optional[str] = None
    destination_country: Optional[str] = None
    current_location: Optional[str] = None
    shipment_status: Optional[str] = None
    shipment_weight: Optional[float] = None
    shipping_method: Optional[str] = None
    estimated_delivery_date: Optional[str] = None
    shipment_history: Optional[str] = None


class Shipment(ShipmentBase):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    tracking_number: str = Field(default_factory=generate_tracking_number)
    last_updated: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


# API Routes
@api_router.get("/")
async def root():
    return {"message": "Flagship Couriers API"}


# Auth Routes
@api_router.post("/auth/register", response_model=TokenResponse)
async def register(user_data: UserRegister):
    """Register a new user (default role: user, not admin)"""
    # Check if email already exists
    existing = await db.users.find_one({"email": user_data.email.lower()})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Validate role - public registration can only create 'user' role
    # Admin users must be created by existing admins or directly in database
    role = "user"  # Force user role for public registration
    
    # Create user
    user_id = str(uuid.uuid4())
    user_doc = {
        "id": user_id,
        "email": user_data.email.lower(),
        "password": hash_password(user_data.password),
        "name": user_data.name,
        "role": role,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.users.insert_one(user_doc)
    
    # Create token
    access_token = create_access_token({"sub": user_id})
    
    return TokenResponse(
        access_token=access_token,
        user=UserResponse(
            id=user_id,
            email=user_doc["email"],
            name=user_doc["name"],
            role=user_doc["role"],
            created_at=user_doc["created_at"]
        )
    )


@api_router.post("/auth/login", response_model=TokenResponse)
async def login(credentials: UserLogin):
    """Login and get access token"""
    user = await db.users.find_one({"email": credentials.email.lower()})
    
    if not user or not verify_password(credentials.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    # Ensure role field exists (for backwards compatibility)
    role = user.get("role", "user")
    
    access_token = create_access_token({"sub": user["id"]})
    
    return TokenResponse(
        access_token=access_token,
        user=UserResponse(
            id=user["id"],
            email=user["email"],
            name=user["name"],
            role=role,
            created_at=user["created_at"]
        )
    )


@api_router.get("/auth/me", response_model=UserResponse)
async def get_me(current_user: dict = Depends(get_current_user)):
    """Get current user info"""
    # Ensure role is included
    return UserResponse(
        id=current_user["id"],
        email=current_user["email"],
        name=current_user["name"],
        role=current_user.get("role", "user"),
        created_at=current_user["created_at"]
    )


# Shipment Routes (Admin Protected - require admin role)
@api_router.get("/shipments", response_model=List[Shipment])
async def get_all_shipments(admin_user: dict = Depends(get_admin_user)):
    """Get all shipments (admin only)"""
    shipments = await db.shipments.find({}, {"_id": 0}).to_list(1000)
    return shipments


@api_router.get("/shipments/{shipment_id}", response_model=Shipment)
async def get_shipment(shipment_id: str, admin_user: dict = Depends(get_admin_user)):
    """Get a single shipment by ID (admin only)"""
    shipment = await db.shipments.find_one({"id": shipment_id}, {"_id": 0})
    if not shipment:
        raise HTTPException(status_code=404, detail="Shipment not found")
    return shipment


# Public Tracking Route (Now requires authentication)
@api_router.get("/track/{tracking_number}", response_model=Shipment)
async def track_shipment(tracking_number: str, current_user: dict = Depends(get_current_user)):
    """Track a shipment by tracking number (requires authentication)"""
    shipment = await db.shipments.find_one(
        {"tracking_number": tracking_number.upper()}, 
        {"_id": 0}
    )
    if not shipment:
        raise HTTPException(status_code=404, detail="Shipment not found")
    return shipment


@api_router.post("/shipments", response_model=Shipment)
async def create_shipment(shipment_data: ShipmentCreate, admin_user: dict = Depends(get_admin_user)):
    """Create a new shipment (admin only)"""
    if shipment_data.shipment_status not in VALID_STATUSES:
        raise HTTPException(status_code=400, detail=f"Invalid status. Must be one of: {VALID_STATUSES}")
    
    if shipment_data.shipping_method not in VALID_SHIPPING_METHODS:
        raise HTTPException(status_code=400, detail=f"Invalid shipping method. Must be one of: {VALID_SHIPPING_METHODS}")
    
    # Check if tracking number already exists (if provided)
    if shipment_data.tracking_number:
        existing = await db.shipments.find_one({"tracking_number": shipment_data.tracking_number.upper()})
        if existing:
            raise HTTPException(status_code=400, detail="Tracking number already exists")
    
    shipment_dict = shipment_data.model_dump()
    
    # Generate tracking number if not provided
    if not shipment_dict.get('tracking_number'):
        shipment_dict['tracking_number'] = generate_tracking_number()
    else:
        shipment_dict['tracking_number'] = shipment_dict['tracking_number'].upper()
    
    shipment = Shipment(**shipment_dict)
    
    # Set initial location if not provided
    if not shipment.current_location:
        shipment.current_location = shipment.origin_country
    
    # Add initial history entry
    timestamp = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S UTC")
    initial_history = f"[{timestamp}] {shipment.shipment_status} - {shipment.current_location}: Shipment created"
    shipment.shipment_history = initial_history
    
    doc = shipment.model_dump()
    await db.shipments.insert_one(doc)
    
    return shipment


@api_router.put("/shipments/{shipment_id}", response_model=Shipment)
async def update_shipment(shipment_id: str, update_data: ShipmentUpdate, admin_user: dict = Depends(get_admin_user)):
    """Update a shipment (admin only)"""
    existing = await db.shipments.find_one({"id": shipment_id}, {"_id": 0})
    if not existing:
        raise HTTPException(status_code=404, detail="Shipment not found")
    
    update_dict = {k: v for k, v in update_data.model_dump().items() if v is not None}
    
    if "shipment_status" in update_dict and update_dict["shipment_status"] not in VALID_STATUSES:
        raise HTTPException(status_code=400, detail=f"Invalid status. Must be one of: {VALID_STATUSES}")
    
    if "shipping_method" in update_dict and update_dict["shipping_method"] not in VALID_SHIPPING_METHODS:
        raise HTTPException(status_code=400, detail=f"Invalid shipping method. Must be one of: {VALID_SHIPPING_METHODS}")
    
    update_dict["last_updated"] = datetime.now(timezone.utc).isoformat()
    
    # If status or location changed, append to history
    if "shipment_status" in update_dict or "current_location" in update_dict:
        timestamp = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S UTC")
        new_status = update_dict.get("shipment_status", existing.get("shipment_status", ""))
        new_location = update_dict.get("current_location", existing.get("current_location", ""))
        
        current_history = existing.get("shipment_history", "")
        new_entry = f"\n[{timestamp}] {new_status} - {new_location}: Status updated"
        update_dict["shipment_history"] = current_history + new_entry
    
    await db.shipments.update_one({"id": shipment_id}, {"$set": update_dict})
    
    updated = await db.shipments.find_one({"id": shipment_id}, {"_id": 0})
    return updated


@api_router.post("/shipments/{shipment_id}/history", response_model=Shipment)
async def add_history_entry(shipment_id: str, status: str, location: str, description: str, admin_user: dict = Depends(get_admin_user)):
    """Add a history entry to a shipment (admin only)"""
    existing = await db.shipments.find_one({"id": shipment_id}, {"_id": 0})
    if not existing:
        raise HTTPException(status_code=404, detail="Shipment not found")
    
    if status not in VALID_STATUSES:
        raise HTTPException(status_code=400, detail=f"Invalid status. Must be one of: {VALID_STATUSES}")
    
    timestamp = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S UTC")
    current_history = existing.get("shipment_history", "")
    new_entry = f"\n[{timestamp}] {status} - {location}: {description}"
    
    await db.shipments.update_one(
        {"id": shipment_id},
        {
            "$set": {
                "shipment_history": current_history + new_entry,
                "shipment_status": status,
                "current_location": location,
                "last_updated": datetime.now(timezone.utc).isoformat()
            }
        }
    )
    
    updated = await db.shipments.find_one({"id": shipment_id}, {"_id": 0})
    return updated


@api_router.delete("/shipments/{shipment_id}")
async def delete_shipment(shipment_id: str, admin_user: dict = Depends(get_admin_user)):
    """Delete a shipment (admin only)"""
    result = await db.shipments.delete_one({"id": shipment_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Shipment not found")
    return {"message": "Shipment deleted successfully"}


@api_router.get("/statuses")
async def get_statuses():
    """Get all valid statuses"""
    return {"statuses": VALID_STATUSES}


@api_router.get("/shipping-methods")
async def get_shipping_methods():
    """Get all valid shipping methods"""
    return {"methods": VALID_SHIPPING_METHODS}


# Create unique index on tracking_number
@app.on_event("startup")
async def create_indexes():
    await db.shipments.create_index("tracking_number", unique=True)
    await db.users.create_index("email", unique=True)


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
