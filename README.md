# Deal Agent LK

Deal Agent LK is a prototype for discovering budget-friendly listings from social commerce platforms using a lightweight backend and React frontend. It accepts user queries such as "football boots for Rs 4500" and returns matching listings ranked by closeness to the requested budget.

## Project structure

- `main.py` — FastAPI backend entry point
- `agent.py` — search and ranking logic for the assistant
- `App.jsx` and `main.jsx` — React frontend UI
- `listings.json` — sample listing data used by the prototype

## Run locally

### Backend

```bash
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

### Frontend

```bash
npm install
npm run dev
```

The frontend expects the backend at `http://localhost:8000` by default.

## Notes

The current version uses sample data and can be extended to live search integrations and more advanced product matching.
