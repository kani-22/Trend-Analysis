# Real-Time Social Media Analytics System

A simple full-stack project with:

- **Backend**: FastAPI (Python)
- **Frontend**: HTML/CSS/JavaScript
- **Sentiment analysis**: TextBlob
- **API endpoints**: `/analyze`, `/results`

## Run Backend

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
```

## Run Frontend

Open `frontend/index.html` in your browser (or serve it with any static server).

## API

- `POST /analyze` with JSON body:

```json
{
  "text": "I love this new product!",
  "platform": "twitter",
  "user": "@demo"
}
```

- `GET /results` returns all analyzed posts and sentiment summary.
