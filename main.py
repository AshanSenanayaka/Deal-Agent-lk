from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from agent import run_agent

app = FastAPI(title="Deal Agent Backend API")

# Frontend (React) එක සමඟ සාර්ථකව සම්බන්ධ වීමට CORS Middleware එක සකස් කිරීම
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Production වලදී අවද්‍ය නම් React app එකේ URL එක පමනක් ලබාදිය හැක
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Frontend එකෙන් එන Request Data Format එක Definition කිරීම
class SearchQuery(BaseModel):
    query: str

# Product Search Route
@app.post("/api/search")
async def search(data: SearchQuery):
    # agent.py හි ඇති run_agent function එක හරහා RapidAPI call කර පිළිතුර ලබා ගැනීම
    response = run_agent(data.query)
    return response

# Server එක වැඩදැයි පරීක්ෂා කිරීමට Root Route එක
@app.get("/")
def home():
    return {"status": "Backend is running fine!"}