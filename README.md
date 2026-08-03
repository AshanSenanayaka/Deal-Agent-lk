# Budget Boot Finder (prototype)

A budget-matching agent for social-commerce listings (Facebook Marketplace,
Instagram, TikTok Shop). Ask it something like "football boots for Rs 4500"
and it returns matching listings, ranked by closeness to your budget.

Currently runs on a **mock dataset** (`backend/data/listings.json`) — real
scraping of FB/Instagram/TikTok requires going through their official APIs
and agreeing to their terms of service, so swap in a real data source
before treating results as live.

## Run the backend

```bash
cd backend
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

## Run the frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend expects the API at `http://localhost:8000` by default — set
`VITE_API_URL` if you deploy the backend elsewhere.

## Extending it

- `backend/agent.py` — swap the rule-based `extract_intent` / `rank_listings`
  for LLM calls (OpenRouter/Groq) if you want it to understand messier queries.
- `backend/data/listings.json` — replace with real scraped/API data.
- Add more category keywords in `category_map` as you add product types.
