
import os
import secrets
from pathlib import Path
from dotenv import load_dotenv
from fastapi import HTTPException, Header

ENV_PATH = Path(__file__).resolve().parents[2] / ".env"
load_dotenv(ENV_PATH)


def verify_api_key(x_api_key: str = Header(...)):
    expected_key = os.getenv("CYBER_SENTINEL_API_KEY")

    if not expected_key:
        raise HTTPException(
            status_code=503,
            detail="API authentication is not configured"
        )

    if not secrets.compare_digest(x_api_key, expected_key):
        raise HTTPException(
            status_code=401,
            detail="Invalid API key"
        )

    return True
