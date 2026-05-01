from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import os

from app.core.config import settings
from app.db.session import engine
from app.db import models
from app.api.routes import generate, payment

# Create DB tables
models.Base.metadata.create_all(bind=engine)

# Create image directory
os.makedirs("generated_images", exist_ok=True)

app = FastAPI(title="Love Story AI", version="1.0.0")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_URL, "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Serve generated images
app.mount("/images", StaticFiles(directory="generated_images"), name="images")

# Routes
app.include_router(generate.router, prefix="/api", tags=["generate"])
app.include_router(payment.router, prefix="/api/payment", tags=["payment"])

@app.get("/health")
def health():
    return {"status": "ok", "message": "Love Story AI is running"}