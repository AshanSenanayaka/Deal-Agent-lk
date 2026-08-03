"""Smart Social Media Retrieval Agent with Gemini AI (google-genai) & Serper Live Search.

Processes multilingual Sinhala/Singlish queries using Gemini LLM
and retrieves contextual listings from Facebook Marketplace, Instagram, and TikTok.
"""

import json
import os
import re
from pathlib import Path
import requests
from google import genai
from google.genai import types

try:
    from dotenv import load_dotenv
    load_dotenv()
except ImportError:
    pass

# 1. Gemini Client Setup
GEMINI_KEY = os.getenv("GEMINI_API_KEY")
client = genai.Client(api_key=GEMINI_KEY) if GEMINI_KEY else None


def generate_ai_search_query(user_query: str) -> str:
    """Gemini AI භාවිතයෙන් User ගේ Query එක තේරුම් ගෙන Clean Search Term එකක් සෑදීම."""
    if not client:
        return user_query

    try:
        prompt = f"""
        Analyze this Sri Lankan user query: "{user_query}".
        Extract the target item, target gender/audience (e.g., boys/men/girls/women), and budget if specified.
        Convert it into an optimized search string for Google / Social Media in Sri Lanka.
        Do NOT include girls/female terms if the user asked for boys/men.
        
        Examples:
        - "mata one boyslata thiyena bags" -> "mens boys backpack bag Sri Lanka"
        - "rupiyal 2000 ta bag" -> "backpack bag under 2000 LKR Sri Lanka"
        - "kellන්ට ඇඳුම්" -> "women dresses online Sri Lanka"
        
        Return ONLY the optimized search keyword string, nothing else.
        """
        response = client.models.generate_content(
            model='gemini-2.5-flash',
            contents=prompt,
        )
        cleaned_query = response.text.strip()
        print(f"🤖 Gemini Optimized Search Query: {cleaned_query}")
        return cleaned_query
    except Exception as e:
        print(f"Gemini Query Gen Error: {e}")
        return user_query


def generate_ai_chat_response(user_query: str, search_results: list) -> str:
    """Generate a direct AI recommendation based on the retrieved listings."""
    if not client:
        return "මෙන්න ඔයා සොයපු දේට අදාළ Listings ටික. මම පහලින් හොඳම option ටික එකතු කරලා තිබෙනවා."

    try:
        top_results = search_results[:4]
        prompt = f"""
        User asked: "{user_query}"
        Retrieved results: {json.dumps(top_results, ensure_ascii=False)}

        Act as a helpful Sri Lankan shopping assistant.
        Read the retrieved listings and give a short direct recommendation in Sinhala or Singlish.
        Mention the best item to buy, explain why it fits the request, and keep it concise (2-3 sentences max).
        Do not just list items; give a clear recommendation.
        """
        response = client.models.generate_content(
            model='gemini-2.5-flash',
            contents=prompt,
        )
        return response.text.strip()
    except Exception as e:
        print(f"Gemini Chat Error: {e}")
        return "ඔයාගේ query එකට වඩාත්ම අදාළ Listing එකක් මෙතැනින් තෝරාගන්න පුළුවන්. පහලින් තියෙන options බලන්න."


def search_live_social_media(user_query: str):
    api_key = os.getenv("SERPER_API_KEY")
    if not api_key:
        print("⚠️ SERPER_API_KEY missing!")
        return []

    optimized_query = generate_ai_search_query(user_query)

    headers = {
        "X-API-KEY": api_key,
        "Content-Type": "application/json",
    }

    items = []

    # 1. Facebook & Instagram Real Image Search
    try:
        url_images = "https://google.serper.dev/images"
        payload_images = {
            "q": f"site:facebook.com OR site:instagram.com {optimized_query} Sri Lanka",
            "num": 6
        }
        res_img = requests.post(url_images, headers=headers, json=payload_images, timeout=10)

        if res_img.status_code == 200:
            for idx, img in enumerate(res_img.json().get("images", [])):
                items.append({
                    "id": f"img_{idx}",
                    "title": img.get("title", "Social Media Listing"),
                    "price": None,
                    "platform": "Facebook / Instagram",
                    "type": "image",
                    "description": f"Source: {img.get('domain', 'Social Media')}",
                    "post_url": img.get("link", "#"),
                    "image": img.get("imageUrl") or img.get("thumbnailUrl")
                })
    except Exception as e:
        print(f"Error in Image Search: {e}")

    # 2. Organic Search (Facebook Marketplace & Instagram Posts)
    try:
        url_organic = "https://google.serper.dev/search"
        payload_organic = {
            "q": f"site:facebook.com/marketplace OR site:instagram.com {optimized_query}",
            "num": 4
        }
        res = requests.post(url_organic, headers=headers, json=payload_organic, timeout=10)

        if res.status_code == 200:
            for idx, item in enumerate(res.json().get("organic", [])):
                snippet = item.get("snippet", "")
                link = item.get("link", "#")

                price_match = re.search(r'(?:Rs\.?|LKR)\s*([\d,]+)', snippet, re.IGNORECASE)
                extracted_price = int(price_match.group(1).replace(',', '')) if price_match else None

                platform = "Facebook Marketplace" if "facebook.com" in link else "Instagram"
                img_src = item.get("imageUrl") or item.get("thumbnailUrl")

                items.append({
                    "id": f"live_{idx}",
                    "title": item.get("title", "").replace(" - Facebook Marketplace", ""),
                    "price": extracted_price,
                    "platform": platform,
                    "type": "post",
                    "description": snippet,
                    "post_url": link,
                    "image": img_src
                })
    except Exception as e:
        print(f"Error in Organic Search: {e}")

    return items


def run_agent(query: str):
    """Main Agent Runner."""
    try:
        results = search_live_social_media(query)
        ai_message = generate_ai_chat_response(query, results)
    except Exception as e:
        print(f"Agent Execution Error: {e}")
        results = []
        ai_message = "සමාවෙන්න, සෙවුම අතරතුර දෝෂයක් සිදු වුණා."

    return {
        "intent": {"raw_query": query},
        "results": results,
        "message": ai_message,
    }