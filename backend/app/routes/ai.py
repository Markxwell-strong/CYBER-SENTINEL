
from fastapi import APIRouter, HTTPException, Request, Depends
from pydantic import BaseModel, HttpUrl, Field
from app.ai.analyzer import analyze_url, analyze_urls
from app.utils.rate_limiter import limiter
from app.utils.auth import verify_api_key

router = APIRouter(prefix="/ai", tags=["AI Analysis"])


class URLAnalysisRequest(BaseModel):
    url: HttpUrl


class BatchURLAnalysisRequest(BaseModel):
    urls: list[HttpUrl] = Field(min_length=1, max_length=100)


@router.post("/analyze")
@limiter.limit("30/minute")
async def analyze_website(
    request: Request,
    body: URLAnalysisRequest,
    authenticated: bool = Depends(verify_api_key)
):
    try:
        result = analyze_url(str(body.url))
        return result

    except FileNotFoundError as error:
        raise HTTPException(status_code=503, detail=str(error))

    except Exception:
        raise HTTPException(status_code=500, detail="AI analysis failed")


@router.post("/analyze-batch")
@limiter.limit("5/minute")
async def analyze_multiple_websites(
    request: Request,
    body: BatchURLAnalysisRequest,
    authenticated: bool = Depends(verify_api_key)
):
    try:
        urls = [str(url) for url in body.urls]
        results = analyze_urls(urls)

        return {
            "total": len(results),
            "results": results
        }

    except FileNotFoundError as error:
        raise HTTPException(status_code=503, detail=str(error))

    except Exception:
        raise HTTPException(status_code=500, detail="Batch analysis failed")
