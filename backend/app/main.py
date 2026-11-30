from contextlib import asynccontextmanager
from app.database import init_db
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes.intake import router as intake_router
from app.routes.doctor import router as doctor_router

@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    yield

app = FastAPI(
    title="MeriSehat API",
    description="Voice-first clinical intake assistant",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://meri-sehat-ashy.vercel.app",
    ],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(intake_router)
app.include_router(doctor_router)

@app.get("/")
def root():
    return {
        "message": "MeriSehat Backend is running"
    }


@app.get("/health")
def health():
    return {
        "status": "healthy",
        "service": "MeriSehat API"
    }
