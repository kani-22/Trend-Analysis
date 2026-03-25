from datetime import datetime
from typing import List, Optional

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from textblob import TextBlob


app = FastAPI(title="Real-Time Social Media Analytics System")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class AnalyzeRequest(BaseModel):
    text: str = Field(..., min_length=1)
    platform: str = "unknown"
    user: Optional[str] = None


class AnalyzeResult(BaseModel):
    id: int
    text: str
    platform: str
    user: Optional[str]
    sentiment_label: str
    polarity: float
    subjectivity: float
    created_at: datetime


results_store: List[AnalyzeResult] = []


def label_from_polarity(polarity: float) -> str:
    if polarity > 0.1:
        return "positive"
    if polarity < -0.1:
        return "negative"
    return "neutral"


@app.post("/analyze", response_model=AnalyzeResult)
def analyze(payload: AnalyzeRequest):
    blob = TextBlob(payload.text)
    polarity = round(blob.sentiment.polarity, 4)
    subjectivity = round(blob.sentiment.subjectivity, 4)

    result = AnalyzeResult(
        id=len(results_store) + 1,
        text=payload.text,
        platform=payload.platform,
        user=payload.user,
        sentiment_label=label_from_polarity(polarity),
        polarity=polarity,
        subjectivity=subjectivity,
        created_at=datetime.utcnow(),
    )

    results_store.append(result)
    return result


@app.get("/results")
def get_results():
    total = len(results_store)
    sentiment_counts = {"positive": 0, "neutral": 0, "negative": 0}

    for item in results_store:
        sentiment_counts[item.sentiment_label] += 1

    return {
        "total": total,
        "sentiment_counts": sentiment_counts,
        "results": results_store,
    }
