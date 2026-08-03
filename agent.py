import os
import requests
import google.generativeai as genai

# ---------------------------------------------------------------------------
# 1. Configuration & API Keys (Environment Variables / Streamlit Secrets)
# ---------------------------------------------------------------------------
# Streamlit Cloud deploy කරන විට හෝ local .env භාවිතයේදී System Environment variables වලින් Keys ගනී
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
RAPIDAPI_KEY = os.getenv("RAPIDAPI_KEY")

# Gemini configure කිරීම
if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)

RAPIDAPI_HOST = "facebook-scraper3.p.rapidapi.com"


# ---------------------------------------------------------------------------
# 2. RapidAPI Scraper Helper Function
# ---------------------------------------------------------------------------
def fetch_facebook_photos(page_id="100064830872783"):
    """RapidAPI හරහා Facebook Page එකේ Photos සහ Details ලබාගන්නා Function එක."""
    url = "https://facebook-scraper3.p.rapidapi.com/page/photos"
    querystring = {"page_id": page_id}

    headers = {
        "x-rapidapi-key": RAPIDAPI_KEY,
        "x-rapidapi-host": RAPIDAPI_HOST,
        "Content-Type": "application/json",
    }

    try:
        response = requests.get(
            url, headers=headers, params=querystring, timeout=10
        )
        if response.status_code == 200:
            return response.json()
        else:
            print(
                f"RapidAPI Error Response: {response.status_code} -"
                f" {response.text}"
            )
            return None
    except Exception as e:
        print(f"Error fetching from RapidAPI: {e}")
        return None


# ---------------------------------------------------------------------------
# 3. Main Agent Function (Multi-language Auto-Detection Response)
# ---------------------------------------------------------------------------
def run_agent(user_query: str):
    """RapidAPI Facebook Scraper එකයි Gemini AI එකයි එකතු කර User ගේ භාෂාවෙන් උත්තර දෙන Agent logic එක."""
    # Step A: RapidAPI එකෙන් Facebook Data Extract කරගැනීම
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
            # Direct Image Link එක ගැනීම
            image_url = (
                item.get("image")
                or item.get("url")
                or item.get("src")
                or item.get("media_url")
                or ""
            )

            # Caption එක ගැනීම
            caption = (
                item.get("caption")
                or item.get("text")
                or item.get("title")
                or f"Product Item #{index + 1}"
            )
            clean_title = (
                caption[:45] + "..." if len(caption) > 45 else caption
            )

            # Link එක ගැනීම
            post_link = (
                item.get("link")
                or item.get("post_url")
                or "https://facebook.com"
            )

            scraped_results.append({
                "id": str(index + 1),
                "title": clean_title,
                "mediaUrl": image_url,
                "price": item.get("price", "Ask Price"),
                "platform": "Facebook",
                "post_url": post_link,
            })

    # Step B: Gemini AI හරහා User ගේ Language එක අනුව Smart Summary එකක් සාදා ගැනීම
    ai_summary = ""
    try:
        if not GEMINI_API_KEY:
            raise ValueError("GEMINI_API_KEY is not set.")

        model = genai.GenerativeModel("gemini-1.5-flash")

        # 🎯 Multi-language Auto Detection Prompt
        prompt = f"""
        You are an AI Deal Finder Agent for a Sri Lankan social media deals aggregator app.
        User Search Query: "{user_query}"
        Total Listings Found from Social Scraper: {len(scraped_results)}
        
        INSTRUCTIONS:
        1. Detect the language and style of the User Search Query ({user_query}).
        2. Respond STRICTLY in the EXACT SAME language and script as the query:
           - If English -> Reply in English.
           - If Sinhala Unicode (සිංහල) -> Reply in Sinhala Unicode.
           - If Singlish (Sinhala written in English letters, e.g., "Meka keeyada", "shirt thiyenawada") -> Reply in natural Singlish (e.g., "Menna oyata adala listings tikak!").
           - If Tamil (தமிழ் or Tamil in English letters) -> Reply in Tamil accordingly.
        3. Keep the response very friendly, polite, helpful, and short (1-2 sentences).
        4. Mention naturally that you found some deals/items on social media matching their request.
        5. Do NOT output JSON or extra formatting—provide ONLY the text response.
        """

        ai_response = model.generate_content(prompt)
        ai_summary = ai_response.text.strip()
    except Exception as e:
        print(f"Gemini AI Generation Fallback: {e}")
        # Fallback message එක English නොවී neutral/Singlish කිරීම:
        ai_summary = f"Menna '{user_query}' sandaha hoyagath social media listings:"

    # Step C: Frontend එකට JSON Object එක Return කිරීම
    return {"ai_summary": ai_summary, "results": scraped_results}