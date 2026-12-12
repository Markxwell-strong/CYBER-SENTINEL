from fastapi import FastAPI
from app.routes.ai import router as ai_router

app = FastAPI(
    title="CYBER-SENTINEL API",
    description="AI-powered browser security backend",
    version="1.0.0"
)

app.include_router(ai_router, prefix="/api/v1")