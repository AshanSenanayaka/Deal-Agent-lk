import os
import requests
from dotenv import load_dotenv
import streamlit as st
from google import genai

# ---------------------------------------------------------------------------
# 1. Configuration & API Keys
# ---------------------------------------------------------------------------
load_dotenv()

GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-3.6-flash")
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
RAPIDAPI_KEY = os.getenv("RAPIDAPI_KEY", "")

try:
    if not GEMINI_API_KEY and hasattr(st, "secrets") and "GEMINI_API_KEY" in st.secrets:
        GEMINI_API_KEY = st.secrets["GEMINI_API_KEY"]
    if not RAPIDAPI_KEY and hasattr(st, "secrets") and "RAPIDAPI_KEY" in st.secrets:
        RAPIDAPI_KEY = st.secrets["RAPIDAPI_KEY"]
except Exception:
    pass

client = None
if GEMINI_API_KEY:
    client = genai.Client(api_key=GEMINI_API_KEY)

RAPIDAPI_HOST = "facebook-scraper3.p.rapidapi.com"

# ---------------------------------------------------------------------------
# 2. Scraper Helper
# ---------------------------------------------------------------------------
def fetch_facebook_photos(page_id="100064830872783"):
    url = "https://facebook-scraper3.p.rapidapi.com/page/photos"
    querystring = {"page_id": page_id}
    headers = {
        "x-rapidapi-key": RAPIDAPI_KEY,
        "x-rapidapi-host": RAPIDAPI_HOST,
        "Content-Type": "application/json",
    }
    try:
        response = requests.get(url, headers=headers, params=querystring, timeout=12)
        if response.status_code == 200:
            return response.json()
        return None
    except Exception as e:
        print(f"[ERROR] RapidAPI Exception: {e}")
        return None

# ---------------------------------------------------------------------------
# 3. Agent Logic with Semantic Matching & Platform Fallbacks
# ---------------------------------------------------------------------------
def run_agent(user_query: str):
    facebook_data = fetch_facebook_photos()
    scraped_results = []
    
    if facebook_data:
        items = facebook_data.get("results", facebook_data) if isinstance(facebook_data, dict) else facebook_data
        if isinstance(items, list):
            for item in items[:15]:
                post_id = item.get("post_id") or item.get("id") or ""
                raw_url = item.get("post_url") or item.get("url") or item.get("link") or item.get("permalink_url") or ""
                
                final_post_url = raw_url if raw_url else (f"https://www.facebook.com/{post_id}" if post_id else f"https://www.facebook.com/search/top?q={user_query}")
                title_text = item.get("title") or item.get("name") or item.get("caption") or item.get("text") or "Product Listing"
                
                # Strict matching වෙනුවට generic array එකට එකතු කිරීම
                scraped_item = {
                    "title": title_text[:80] + "..." if len(title_text) > 80 else title_text,
                    "price": item.get("price") or item.get("price_text") or "Contact for Price",
                    "platform": "Facebook",
                    "post_url": final_post_url,
                    "mediaUrl": item.get("media_url") or item.get("image_url") or item.get("full_picture") or item.get("src") or "",
                    "description": item.get("description") or item.get("text") or ""
                }
                scraped_results.append(scraped_item)

    # Multi-platform direct search links (Instagram, TikTok, FB Marketplace)
    encoded_query = requests.utils.quote(user_query)
    platform_links = {
        "facebook_marketplace": f"https://www.facebook.com/marketplace/search/?query={encoded_query}",
        "instagram_search": f"https://www.instagram.com/explore/tags/{encoded_query.replace('%20', '')}/",
        "tiktok_search": f"https://www.tiktok.com/search?q={encoded_query}"
    }

    # Step 3: AI Smart Matching & Translation (Singlish -> English Deals)
    ai_summary = ""
    if GEMINI_API_KEY and client:
        try:
            products_text = "\n".join([
                f"- {item['title']}: {item['price']} (Link: {item['post_url']})"
                for item in scraped_results[:5]
            ])
            
            prompt = f"""
            You are an intelligent deal-finder assistant in Sri Lanka for Facebook, Instagram, and TikTok.
            
            User search query (might be Singlish or English): "{user_query}"
            Scraped Items Available:
            {products_text if products_text else "No direct scraped items."}
            
            Instructions:
            1. Understand the user's search intent (e.g., if query is "3000 ta thiyena bags", they want bags around LKR 3000).
            2. If any scraped items match or are similar, suggest them.
            3. Provide a friendly summary in Sinhala/English recommending the user check Instagram, TikTok, and Facebook Marketplace links if scraped data is limited.
            """
            
            interaction = client.interactions.create(
                model=GEMINI_MODEL,
                input=prompt
            )
            ai_summary = interaction.output_text if interaction else "AI summary could not be generated."
        except Exception as e:
            print(f"[ERROR] Gemini Error: {e}")
            ai_summary = f"Searching deals for '{user_query}'..."

    return {
        "ai_summary": ai_summary,
        "results": scraped_results,
        "platform_links": platform_links
    }