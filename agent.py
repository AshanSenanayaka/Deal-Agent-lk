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
    """Search Results මත පදනම්ව User ට සිංහලෙන් / Singlish වලින් friendly පිළිතුරක් සකස් කිරීම."""
    if not client:
        return "මෙන්න ඔයා සොයපු දේට අදාළ Listings ටික:"

    try:
        prompt = f"""
        User asked: "{user_query}"
        Search Results found: {json.dumps(search_results[:3], ensure_ascii=False)}

        Act as a helpful, friendly Sri Lankan AI Shopping Assistant.
        Respond directly to the user in natural Sinhala (or Singlish if query was Singlish).
        Acknowledge their request (e.g., if they asked for boys' items specifically, confirm you found items tailored for boys/men).
        Keep the answer helpful and short (2-3 sentences max).
        """
        response = client.models.generate_content(
            model='gemini-2.5-flash',
            contents=prompt,
        )
        return response.text.strip()
    except Exception as e:
        print(f"Gemini Chat Error: {e}")
        return "මෙන්න ඔයා ඉල්ලපු දේට අදාළ හොඳම Results ටික:"


def search_live_social_media(user_query: str):
    """Serper-powered Live Search using Gemini-optimized queries."""
    api_key = os.getenv("SERPER_API_KEY")
    if not api_key:
        print("⚠️ SERPER_API_KEY missing!")
        return []

    # Gemini එකෙන් Smart Query එක හදාගැනීම
    optimized_query = generate_ai_search_query(user_query)

    search_term = f"site:facebook.com/marketplace OR site:instagram.com {optimized_query}"
    
    headers = {
        "X-API-KEY": api_key,
        "Content-Type": "application/json",
    }

    items = []

    # 1. Organic Search
    try:
        url_organic = "https://google.serper.dev/search"
        payload_organic = {"q": search_term, "num": 5}
        res = requests.post(url_organic, headers=headers, json=payload_organic, timeout=10)
        
        if res.status_code == 200:
            for idx, item in enumerate(res.json().get("organic", [])):
                snippet = item.get("snippet", "")
                link = item.get("link", "#")
                
                price_match = re.search(r'(?:Rs\.?|LKR)\s*([\d,]+)', snippet, re.IGNORECASE)
                extracted_price = int(price_match.group(1).replace(',', '')) if price_match else None
                
                phone_match = re.search(r'(?:\+94|0)?7[01245678]\d{7}', snippet)
                phone_number = phone_match.group(0) if phone_match else "Not Provided"

                platform = "Facebook Marketplace" if "facebook.com" in link else "Instagram"

                items.append({
                    "id": f"live_{idx}",
                    "title": item.get("title", "").replace(" - Facebook Marketplace", "").replace(" | Instagram", ""),
                    "price": extracted_price,
                    "platform": platform,
                    "type": "post",
                    "description": snippet,
                    "post_url": link,
                    "phone": phone_number,
                    "image": item.get("imageUrl") or item.get("thumbnailUrl") or "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&auto=format&fit=crop"
                })
    except Exception as e:
        print(f"Error in Organic Search: {e}")

    # 2. Image Search
    try:
        url_images = "https://google.serper.dev/images"
        payload_images = {"q": f"{optimized_query} Sri Lanka", "num": 3}
        res_img = requests.post(url_images, headers=headers, json=payload_images, timeout=10)
        
        if res_img.status_code == 200:
            for idx, img in enumerate(res_img.json().get("images", [])):
                img_url = img.get("imageUrl") or img.get("thumbnailUrl") or "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&auto=format&fit=crop"
                items.append({
                    "id": f"img_{idx}",
                    "title": img.get("title", "Product Image"),
                    "price": None,
                    "platform": "Social Media Image",
                    "type": "image",
                    "description": f"Image result from {img.get('domain', 'Social Media')}",
                    "post_url": img.get("link", "#"),
                    "image": img_url
                })
    except Exception as e:
        print(f"Error in Image Search: {e}")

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