import uvicorn
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from agent import run_agent

# ---------------------------------------------------------------------------
# 1. FastAPI Backend setup
# ---------------------------------------------------------------------------
app = FastAPI(title="Deal Agent Backend API")

# Configure CORS properly
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # For production, replace with specific origins like ["http://localhost:5173"]
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class SearchQuery(BaseModel):
    query: str

@app.post("/api/search")
async def search(data: SearchQuery):
    try:
        if not data.query:
            raise HTTPException(status_code=400, detail="Query cannot be empty")
        
        response = run_agent(data.query)
        return response
    except Exception as e:
        print(f"Error in /api/search: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/health")
def health():
    return {"status": "Backend is running fine!"}

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
