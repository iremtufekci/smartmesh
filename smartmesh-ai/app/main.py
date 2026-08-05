from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app import config
from app.routers.analyze import router as analyze_router

app = FastAPI(
    title=config.NAME,
    description="SmartMesh yapay zeka servisi — Groq (Grok) ile arıza analizi",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(analyze_router)


@app.get("/")
def root():
    return {
        "service": config.NAME,
        "provider": config.PROVIDER,
        "docs": "/docs",
    }
