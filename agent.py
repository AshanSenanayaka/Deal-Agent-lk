import json
import os
import requests
import google.generativeai as genai

# ---------------------------------------------------------------------------
# 1. Configuration & API Keys
# ---------------------------------------------------------------------------
# Gemini API Key (ඔයාගේ Environment variable එකෙන් හෝ direct key එකෙන් ගන්න)
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "YOUR_GEMINI_API_KEY_HERE")
genai.configure(api_key=GEMINI_API_KEY)

# RapidAPI Facebook Scraper Credentials
RAPIDAPI_KEY = "c95350895bmsh5836041d96e2aaep104e53jsn7b93944cc9a1"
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
# 3. Main Agent Function (Combined AI + Scraper)
# ---------------------------------------------------------------------------
def run_agent(user_query: str):
    """Gemini AI එකයි RapidAPI Facebook Scraper එකයි දෙකම එකතු කර සාදන ලද Agent logic එක."""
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
                "mediaUrl": image_url,  # React <img> tag එකට යන direct image URL එක
                "price": item.get("price", "Price on Request"),
                "platform": "Facebook",
                "post_url": post_link,
            })

    # Step B: Gemini AI හරහා User Query එකට ගැලපෙන Smart Summary එකක් සාදා ගැනීම
    ai_summary = ""
    try:
        model = genai.GenerativeModel("gemini-1.5-flash")

        prompt = f"""
        You are an AI Deal Finder Agent for a social media deals aggregator app in Sri Lanka.
        User Search Query: "{user_query}"
        Total Listings Found from Social Scraper: {len(scraped_results)}
        
        Write a very concise, friendly 1-2 sentence response summarizing what was found for the user.
        If Sri Lankan context or Sinhala/English mix is preferred, respond warmly in natural tone.
        Do not output JSON, just plain response text.
        """

        ai_response = model.generate_content(prompt)
        ai_summary = ai_response.text.strip()
    except Exception as e:
        print(f"Gemini AI Generation Fallback: {e}")
        ai_summary = (
            f"Here are the social media listings found for '{user_query}':"
        )

    # Step C: Frontend එක ඉල්ලන සම්පූර්ණ JSON Object එක Return කිරීම
    return {"ai_summary": ai_summary, "results": scraped_results}