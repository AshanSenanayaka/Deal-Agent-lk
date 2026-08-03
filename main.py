from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from agent import run_agent
from pydantic import BaseModel

app = FastAPI()

# Frontend එකට Backend එක එක්ක Connection එක හදන්න මේක අත්‍යවශ්‍යයි:
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class SearchQuery(BaseModel):
    query: str

@app.post("/api/search")
async def search(data: SearchQuery):
    response = run_agent(data.query)
    return response

@app.get("/")
def home():
    return {"status": "Backend is running fine!"}