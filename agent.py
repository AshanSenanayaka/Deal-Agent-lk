import os
import requests
from dotenv import load_dotenv
import streamlit as st
from google import genai

# ---------------------------------------------------------------------------
# 1. Configuration & API Keys (.env support)
# ---------------------------------------------------------------------------
load_dotenv()

# .env file එකෙන් GEMINI_MODEL ලබා ගැනීම (Default ලෙස gemini-3.6-flash භාවිත වේ)
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-3.6-flash")
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
RAPIDAPI_KEY = os.getenv("RAPIDAPI_KEY", "")

# Streamlit secrets fallback
try:
    if not GEMINI_API_KEY and hasattr(st, "secrets") and "GEMINI_API_KEY" in st.secrets:
        GEMINI_API_KEY = st.secrets["GEMINI_API_KEY"]
    if not RAPIDAPI_KEY and hasattr(st, "secrets") and "RAPIDAPI_KEY" in st.secrets:
        RAPIDAPI_KEY = st.secrets["RAPIDAPI_KEY"]
except Exception:
    pass

# Gemini Client Configure කිරීම
client = None
if GEMINI_API_KEY:
    client = genai.Client(api_key=GEMINI_API_KEY)

RAPIDAPI_HOST = "facebook-scraper3.p.rapidapi.com"

# ---------------------------------------------------------------------------
# 2. Scraper Helper
# ---------------------------------------------------------------------------
def fetch_facebook_photos(page_id="100064830872783"):
    """Fetch photos from a Facebook page using RapidAPI."""
    url = "https://facebook-scraper3.p.rapidapi.com/page/photos"
    querystring = {"page_id": page_id}
    headers = {
        "x-rapidapi-key": RAPIDAPI_KEY,
        "x-rapidapi-host": RAPIDAPI_HOST,
        "Content-Type": "application/json",
    }
    try:
        response = requests.get(url, headers=headers, params=querystring, timeout=10)
        print(f"[DEBUG] RapidAPI Status Code: {response.status_code}")
        if response.status_code == 200:
            return response.json()
        print(f"[DEBUG] RapidAPI Error Response: {response.text}")
        return None
    except Exception as e:
        print(f"[ERROR] RapidAPI Exception: {e}")
        return None

# ---------------------------------------------------------------------------
# 3. Agent Logic
# ---------------------------------------------------------------------------
def run_agent(user_query: str):
    # Step 1: Fetch data from Facebook
    facebook_data = fetch_facebook_photos()
    
    print(f"[DEBUG] Scraped Facebook Data: {facebook_data}")

    # Step 2: Process scraped results
    scraped_results = []
    if facebook_data:
        items = facebook_data.get("results", facebook_data) if isinstance(facebook_data, dict) else facebook_data
        if isinstance(items, list):
            for item in items[:10]:
                scraped_item = {
                    "title": item.get("title") or item.get("name") or item.get("caption") or "Product",
                    "price": item.get("price") or item.get("price_text") or "Ask Price",
                    "platform": "Facebook",
                    "post_url": item.get("post_url") or item.get("url") or item.get("link") or "",
                    "mediaUrl": item.get("media_url") or item.get("image_url") or item.get("full_picture") or item.get("src") or "",
                    "description": item.get("description") or item.get("text") or ""
                }
                scraped_results.append(scraped_item)
    
    # Step 3: Generate AI summary using Gemini Interactions API
    ai_summary = ""
    if not GEMINI_API_KEY or not client:
        ai_summary = "AI summary unavailable: GEMINI_API_KEY is missing from .env or st.secrets."
    elif not scraped_results:
        ai_summary = "AI summary unavailable: No product data returned from RapidAPI."
    else:
        try:
            products_text = "\n".join([
                f"- {item['title']}: {item['price']} (Platform: {item['platform']})"
                for item in scraped_results[:5]
            ])
            
            prompt = f"""
            You are a deal-finding assistant in Sri Lanka. Based on the following products:
            
            {products_text}
            
            The user is looking for: "{user_query}"
            
            Provide a helpful summary of the best deals, including:
            1. What products are available
            2. Which ones are most relevant to the user's search
            3. Any price insights or recommendations
            
            Keep the response brief and friendly.
            """
            
            # Interactions API භාවිතයෙන් model call එක සිදු කිරීම
            interaction = client.interactions.create(
                model=GEMINI_MODEL,
                input=prompt
            )
            ai_summary = interaction.output_text if interaction else "AI summary could not be generated."
            
        except Exception as e:
            print(f"[ERROR] Gemini Generation Error: {e}")
            ai_summary = f"AI summary error: {e}"
    
    return {
        "ai_summary": ai_summary,
        "results": scraped_results
    }

# ---------------------------------------------------------------------------
# 4. Streamlit UI Rendering
# ---------------------------------------------------------------------------
if __name__ == "__main__":
    st.set_page_config(page_title="Deal Finder Agent LK", page_icon="🛍️", layout="centered")

    st.title("🛍️ Deal Finder Agent LK")
    st.write("Search social media for the best deals in Sri Lanka!")

    user_query = st.text_input("Enter what you are looking for:", placeholder="e.g., T-shirts, Shoes, keeyada...")

    if st.button("Search Deals", type="primary"):
        if user_query.strip():
            with st.spinner("Searching for deals..."):
                res = run_agent(user_query)
                if res.get("ai_summary"):
                    st.info(res["ai_summary"])
                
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