import streamlit as st
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from agent import run_agent

# ---------------------------------------------------------------------------
# 1. FastAPI Backend setup (API requests සඳහා)
# ---------------------------------------------------------------------------
app = FastAPI(title="Deal Agent Backend API")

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

@app.get("/api/health")
def health():
    return {"status": "Backend is running fine!"}


# ---------------------------------------------------------------------------
# 2. Streamlit UI (Frontend Display)
# ---------------------------------------------------------------------------
st.set_page_config(page_title="Deal Finder Agent LK", page_icon="🛍️", layout="centered")

st.title("🛍️ Deal Finder Agent LK")
st.write("Search social media for the best deals in Sri Lanka!")

# User Query Input
user_query = st.text_input("Enter what you are looking for:", placeholder="e.g., T-shirts, Shoes, keeyada...")

if st.button("Search Deals", type="primary"):
    if user_query.strip():
        with st.spinner("Searching for deals..."):
            # Direct agent logic call
            res = run_agent(user_query)
            
            # Show AI Summary
            if res.get("ai_summary"):
                st.info(res["ai_summary"])
            
            # Show Scraped Results
            results = res.get("results", [])
            if results:
                st.subheader("Found Listings:")
                for item in results:
                    with st.container():
                        col1, col2 = st.columns([1, 2])
                        with col1:
                            if item.get("mediaUrl"):
                                st.image(item["mediaUrl"], use_container_width=True)
                        with col2:
                            st.subheader(item.get("title", "Product"))
                            st.write(f"**Price:** {item.get('price', 'Ask Price')}")
                            st.write(f"**Platform:** {item.get('platform', 'Facebook')}")
                            if item.get("post_url"):
                                st.markdown(f"[View Post]({item['post_url']})")
                        st.divider()
            else:
                st.warning("No listings found for your search query.")
    else:
        st.error("Please enter a search query first.")