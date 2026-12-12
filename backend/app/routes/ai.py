from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, HttpUrl
from app.ai.analyzer import analyze_url

router = APIRouter(prefix="/ai", tags=["AI Analysis"])

class URLAnalysisRequest(BaseModel);
    url: HttpUrl

@router.post("/analyze")
async def analyze_website(request: URLAnalysisRequest):
    try:
        result = analyze_url(str(request.url))
        return result
    except FileNotFoundError as error:
        raise HTTPException(status_code=503, detail=str(error))
    except Exception:
        raise HTTPException(status_code=500, detail="AI analysis failed")