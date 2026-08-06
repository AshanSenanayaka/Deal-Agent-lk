import os
import requests
import google.generativeai as genai
import streamlit as st

# ---------------------------------------------------------------------------
# 1. Configuration & API Keys
# ---------------------------------------------------------------------------
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY") or st.secrets.get("GEMINI_API_KEY", "")
RAPIDAPI_KEY = os.getenv("RAPIDAPI_KEY") or st.secrets.get("RAPIDAPI_KEY", "")

if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)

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
        response = requests.get(url, headers=headers, params=querystring, timeout=10)
        if response.status_code == 200:
            return response.json()
        return None
    except Exception as e:
        print(f"Error fetching from RapidAPI: {e}")
        return None

# ---------------------------------------------------------------------------
# 3. Agent Logic
# ---------------------------------------------------------------------------
def run_agent(user_query: str):
    raw_api_data = fetch_facebook_photos()
    scraped_results = []

    if raw_api_data:
        photos_list = (
            raw_api_data.get("data")
            or raw_api_data.get("results")
            or raw_api_data.get("items")
            or []
        )

        for index, item in enumerate(photos_list[:6]):
            image_url = (
                item.get("image")
                or item.get("url")
                or item.get("src")
                or item.get("media_url")
                or ""
            )
            caption = (
                item.get("caption")
                or item.get("text")
                or item.get("title")
                or f"Product Item #{index + 1}"
            )
            clean_title = caption[:45] + "..." if len(caption) > 45 else caption
            post_link = item.get("link") or item.get("post_url") or "https://facebook.com"

            scraped_results.append({
                "id": str(index + 1),
                "title": clean_title,
                "mediaUrl": image_url,
                "price": item.get("price", "Ask Price"),
                "platform": "Facebook",
                "post_url": post_link,
            })

    ai_summary = ""
    try:
        if not GEMINI_API_KEY:
            raise ValueError("GEMINI_API_KEY is not set.")

        model = genai.GenerativeModel("gemini-1.5-flash")
        prompt = f"""
        You are an AI Deal Finder Agent for a Sri Lankan social media deals aggregator app.
        User Search Query: "{user_query}"
        Total Listings Found from Social Scraper: {len(scraped_results)}
        
        INSTRUCTIONS:
        1. Detect language/script of query ({user_query}).
        2. Respond in exact same language (English, Sinhala Unicode, Singlish, Tamil).
        3. Friendly, polite, short (1-2 sentences).
        4. Mention deals were found on social media.
        """
        ai_response = model.generate_content(prompt)
        ai_summary = ai_response.text.strip()
    except Exception as e:
        ai_summary = f"Menna '{user_query}' sandaha hoyagath social media listings:"

    return {"ai_summary": ai_summary, "results": scraped_results}

# ---------------------------------------------------------------------------
# 4. Streamlit UI Rendering
# ---------------------------------------------------------------------------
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