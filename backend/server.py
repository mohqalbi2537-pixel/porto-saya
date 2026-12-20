import os

from fastapi import APIRouter, FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routers.contact import router as contact_router

app = FastAPI(title="MQT Portfolio API")
api_router = APIRouter(prefix="/api")
api_router.include_router(contact_router)

origins = [origin.strip() for origin in os.environ.get("CORS_ORIGINS", "*").split(",") if origin.strip()]
app.add_middleware(CORSMiddleware, allow_origins=origins, allow_credentials=True, allow_methods=["POST"], allow_headers=["*"])

app.include_router(api_router)