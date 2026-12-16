from app.utils.config import validate_config
from fastapi import FastAPI
from app.routes.ai import router as ai_router
from app.utils.rate_limiter import limiter
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from slowapi.middleware import SlowAPIMiddleware
from app.logger import logger
from contextlib import asynccontextmanager

@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("CYBER-SENTINEL API starting......")
    yield
    logger.info("CYBER-SENTINEL API shutting down.......")

app = FastAPI(
    title="CYBER-SENTINEL API",
    description="AI-powered browser security backend",
    version="1.0.0",
    lifespan=lifespan
)

@app.get("/health")
async def health_check():
    return {
        "status": "online",
        "service": "CYBER-SENTINEL API",
        "version": "1.0.0"
    }

validate_config()

app.state.limiter = limiter
app.add_exception_handler(
    RateLimitExceeded,
    _rate_limit_exceeded_handler
)
app.add_middleware(SlowAPIMiddleware)

app.include_router(ai_router, prefix="/api/v1")