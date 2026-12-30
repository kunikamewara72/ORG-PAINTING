import asyncio
from contextlib import suppress
from fastapi import FastAPI, APIRouter, BackgroundTasks, Depends, Header, HTTPException, Query
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pymongo import ASCENDING, DESCENDING, IndexModel
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr, HttpUrl
from content import PAINTINGS, ARTISTS, EVENTS
from typing import List, Optional
import uuid
from datetime import datetime, timedelta, timezone
import re
from emailer import send_enquiry_alert
from admin_auth import create_admin_token, read_admin_token, verify_admin_credentials


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client: AsyncIOMotorClient = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# One entry per collection: every field a route filters, sorts or dedupes on. Add the index in the same edit as the query.
INDEXES: dict[str, list[IndexModel]] = {
    "status_checks": [
        IndexModel([("id", ASCENDING)], name="id", unique=True),
        IndexModel([("timestamp", DESCENDING)], name="timestamp_desc"),
    ],
    "enquiries": [
        IndexModel([("id", ASCENDING)], name="id", unique=True),
        IndexModel([("created_at", DESCENDING)], name="created_at_desc"),
    ],
    "vendor_applications": [
        IndexModel([("id", ASCENDING)], name="id", unique=True),
        IndexModel([("created_at", DESCENDING)], name="created_at_desc"),
        IndexModel([("status", ASCENDING), ("created_at", DESCENDING)], name="status_created_at"),
    ],
}


async def ensure_indexes() -> None:
    for collection, models in INDEXES.items():
        for model in models:  # one at a time so a bad spec skips only itself
            try:
                await db[collection].create_indexes([model])
            except Exception as exc:  # never block boot on an index; the log line names what to fix
                logging.getLogger(__name__).error("ensure_indexes(%s.%s): %s", collection, model.document["name"], exc)

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


# Define Models
class StatusCheck(BaseModel):
    model_config = ConfigDict(extra="ignore")  # Ignore MongoDB's _id field
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class StatusCheckCreate(BaseModel):
    client_name: str

# Add your routes to the router instead of directly to app
@api_router.get("/")
async def root():
    return {"message": "Hello World"}

@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_dict = input.model_dump()
    status_obj = StatusCheck(**status_dict)
    
    # Convert to dict and serialize datetime to ISO string for MongoDB
    doc = status_obj.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    
    _ = await db.status_checks.insert_one(doc)
    return status_obj

@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks(limit: int = Query(20, ge=1, le=100)):
    # Exclude MongoDB's _id field from the query results
    status_checks = await db.status_checks.find({}, {"_id": 0}).sort("timestamp", -1).limit(limit).to_list(limit)
    
    # Convert ISO string timestamps back to datetime objects
    for check in status_checks:
        if isinstance(check['timestamp'], str):
            check['timestamp'] = datetime.fromisoformat(check['timestamp'])
    
    return status_checks

class EnquiryCreate(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    email: EmailStr
    topic: str = Field(default="Artwork enquiry", max_length=80)
    message: str = Field(min_length=1, max_length=2000)
    subject: Optional[str] = Field(default=None, max_length=160)


class AdminLogin(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=200)


class VendorApplicationCreate(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    phone: str = Field(min_length=5, max_length=40)
    location: str = Field(min_length=2, max_length=120)
    medium: str = Field(min_length=2, max_length=100)
    portfolio_url: Optional[HttpUrl] = Field(default=None)
    biography: str = Field(min_length=30, max_length=3000)


class VendorStatusUpdate(BaseModel):
    status: str


async def require_admin(authorization: str | None = Header(default=None)) -> str:
    scheme, _, token = (authorization or "").partition(" ")
    email = read_admin_token(token) if scheme.casefold() == "bearer" and token else None
    if not email:
        raise HTTPException(status_code=401, detail="Administrator sign-in required")
    return email


@api_router.post("/admin/login")
async def admin_login(credentials: AdminLogin):
    if len(os.environ.get("ADMIN_JWT_SECRET", "")) < 32:
        raise HTTPException(status_code=503, detail="Administrator sign-in is not configured")
    if not verify_admin_credentials(str(credentials.email), credentials.password):
        raise HTTPException(status_code=401, detail="Email or password is incorrect")
    return {"access_token": create_admin_token(str(credentials.email)), "token_type": "bearer", "expires_in": 14400}


@api_router.post("/vendor-applications", status_code=201)
async def create_vendor_application(application: VendorApplicationCreate):
    now = datetime.now(timezone.utc)
    recent = await db.vendor_applications.count_documents({"created_at": {"$gte": (now - timedelta(minutes=10)).isoformat()}})
    if recent >= 12:
        raise HTTPException(status_code=429, detail="Please try again in a few minutes")
    doc = application.model_dump(mode="json")
    doc.update({"id": str(uuid.uuid4()), "status": "pending", "created_at": now.isoformat()})
    await db.vendor_applications.insert_one(doc)
    return {"id": doc["id"], "received": True}


@api_router.get("/admin/vendor-applications")
async def list_vendor_applications(_: str = Depends(require_admin), limit: int = Query(100, ge=1, le=200)):
    records = await db.vendor_applications.find({}, {"_id": 0}).sort("created_at", -1).limit(limit).to_list(limit)
    return records


@api_router.patch("/admin/vendor-applications/{application_id}")
async def update_vendor_application(application_id: str, update: VendorStatusUpdate, _: str = Depends(require_admin)):
    if update.status not in {"pending", "approved", "rejected"}:
        raise HTTPException(status_code=422, detail="Status must be pending, approved, or rejected")
    result = await db.vendor_applications.update_one({"id": application_id}, {"$set": {"status": update.status, "reviewed_at": datetime.now(timezone.utc).isoformat()}})
    if not result.matched_count:
        raise HTTPException(status_code=404, detail="Vendor application not found")
    return {"id": application_id, "status": update.status}


ALERTS_PER_10_MIN = 8  # the mail service allows about 10 sends per 10 minutes per app


def _with_slug(painting: dict) -> dict:
    return {**painting, "slug": re.sub(r"[^a-z0-9]+", "-", painting["title"].lower()).strip("-")}


@api_router.get("/paintings")
async def list_paintings():
    return [_with_slug(p) for p in PAINTINGS]


@api_router.get("/artists")
async def list_artists():
    return ARTISTS


@api_router.get("/events")
async def list_events():
    return EVENTS


async def _alert_studio(doc: dict) -> None:
    try:
        email_id = await send_enquiry_alert(doc)
        await db.enquiries.update_one({"id": doc["id"]}, {"$set": {"alert_email_id": email_id}})
    except Exception as exc:  # the enquiry is already saved; never fail the visitor's request over the alert
        logger.error("Enquiry alert failed for %s: %s", doc["id"], getattr(exc, "detail", exc))


@api_router.post("/enquiries", status_code=201)
async def create_enquiry(enquiry: EnquiryCreate, background: BackgroundTasks):
    doc = enquiry.model_dump()
    doc["id"] = str(uuid.uuid4())
    now = datetime.now(timezone.utc)
    doc["created_at"] = now.isoformat()
    recent = await db.enquiries.count_documents({"created_at": {"$gte": (now - timedelta(minutes=10)).isoformat()}})
    await db.enquiries.insert_one(dict(doc))
    if recent < ALERTS_PER_10_MIN:
        background.add_task(_alert_studio, doc)
    return {"id": doc["id"], "received": True}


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

@app.on_event("startup")
async def start_index_build():
    app.state.index_task = asyncio.create_task(ensure_indexes())  # background: a big index build must not block boot

@app.on_event("shutdown")
async def shutdown_db_client():
    app.state.index_task.cancel()  # stop a build still running before its client closes
    with suppress(asyncio.CancelledError):
        await app.state.index_task
    client.close()
