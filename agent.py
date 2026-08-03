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


# 2. INTENT DETECTION & SORTING PARAMETERS
def detect_sorting_intent(query: str) -> dict:
    """
    Detect sorting/filtering intents from multilingual user queries.
    Returns: {'intent': 'rating|price_low|price_high|popularity', 'keywords': [...]}
    """
    query_lower = query.lower()
    
    # Sorting intent keywords (English, Sinhala, Singlish)
    intent_keywords = {
        'rating': [
            'rating', 'highest rating', 'best rating', 'top rated',
            'rating තියෙන', 'rating එක', 'rating එකම වැඩිම',
            'mewagen', 'rating thiyena', 'best reviews'
        ],
        'price_low': [
            'cheapest', 'lowest price', 'under', 'budget',
            'කුඩා මිල', 'කිසිවක් මිල', 'අඩු මිල',
            'sasto', 'cheap', 'rupiyal'
        ],
        'price_high': [
            'most expensive', 'premium', 'luxury', 'highest price',
            'ඉතා මිල', 'වඩාත්ම සුපිරි'
        ],
        'popularity': [
            'popular', 'trending', 'most likes', 'best seller', 'trending now',
            'popular එක', 'trending', 'piracy', 'වැඩිම', 'liked'
        ]
    }
    
    detected_intent = None
    matched_keywords = []
    
    for intent, keywords in intent_keywords.items():
        for keyword in keywords:
            if keyword.lower() in query_lower:
                detected_intent = intent
                matched_keywords.append(keyword)
                break
        if detected_intent:
            break
    
    return {
        'intent': detected_intent,
        'keywords': matched_keywords,
        'is_sorting_query': detected_intent is not None
    }


def extract_rating_from_description(description: str, search_position: int) -> float:
    """
    Extract or infer rating from item description.
    If explicit rating found, use it. Otherwise, derive from search position.
    """
    # Try to extract explicit rating (e.g., "4.8/5", "★★★★☆")
    rating_match = re.search(r'(\d+(?:\.\d+)?)\s*(?:/\s*5|\s*out of\s*5|★|⭐)', description or "", re.IGNORECASE)
    if rating_match:
        return float(rating_match.group(1))
    
    # Fallback: infer from search position (top results = higher rating)
    # Position 0-1: 4.8-5.0, Position 2-3: 4.5-4.7, Position 4+: 4.0-4.4
    inferred_ratings = [4.9, 4.8, 4.7, 4.6, 4.5, 4.4, 4.3, 4.2]
    return inferred_ratings[min(search_position, len(inferred_ratings) - 1)]


def add_metadata_to_items(items: list) -> list:
    """
    Enrich items with structured metadata (rating, popularity score, etc.)
    """
    enriched_items = []
    for idx, item in enumerate(items):
        # Extract/infer rating
        rating = extract_rating_from_description(item.get('description', ''), idx)
        
        # Create popularity score based on position & platform
        popularity_score = 5.0 - (idx * 0.3)  # Earlier items = higher popularity
        
        enriched_item = {
            **item,
            'rating': round(rating, 1),
            'popularity_score': round(max(1.0, popularity_score), 1),
            'search_rank': idx + 1,
        }
        
        enriched_items.append(enriched_item)
    
    return enriched_items


def sort_items_by_intent(items: list, sort_intent: dict) -> list:
    """
    Sort items based on detected sorting intent.
    """
    intent = sort_intent.get('intent')
    
    if intent == 'rating':
        return sorted(items, key=lambda x: x.get('rating', 0), reverse=True)
    elif intent == 'price_low':
        return sorted(items, key=lambda x: x.get('price') if x.get('price') else float('inf'))
    elif intent == 'price_high':
        return sorted(items, key=lambda x: x.get('price', 0), reverse=True)
    elif intent == 'popularity':
        return sorted(items, key=lambda x: x.get('popularity_score', 0), reverse=True)
    
    # Default: return as-is (already ranked by search relevance)
    return items


def format_items_for_llm_context(items: list, top_count: int = 4) -> str:
    """
    Format items with structured metadata for LLM context.
    Emphasizes rating, price, and ranking.
    """
    formatted = []
    for idx, item in enumerate(items[:top_count], 1):
        item_str = f"""
Item {idx}: {item.get('title', 'N/A')}
  Rating: {item.get('rating', 'N/A')}/5.0
  Price: Rs. {item.get('price', 'On Request') if item.get('price') else 'On Request'}
  Platform: {item.get('platform', 'N/A')}
  Description: {item.get('description', 'N/A')[:100]}...
  Popularity Score: {item.get('popularity_score', 'N/A')}/5.0
"""
        formatted.append(item_str)
    
    return "\n".join(formatted)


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


def generate_ai_chat_response(user_query: str, search_results: list, sort_intent: dict = None) -> str:
    """Generate a direct AI recommendation based on the retrieved and sorted listings."""
    if not client:
        return "මෙන්න ඔයා සොයපු දේට අදාළ Listings ටික. මම පහලින් හොඳම option ටික එකතු කරලා තිබෙනවා."

    try:
        top_results = search_results[:4]
        
        # Format items with structured metadata
        formatted_items = format_items_for_llm_context(top_results)
        
        # Build context about the sorting intent
        sorting_context = ""
        if sort_intent and sort_intent.get('is_sorting_query'):
            intent = sort_intent.get('intent', '')
            if intent == 'rating':
                sorting_context = "User specifically asked for items with the HIGHEST RATING. Emphasize the top-rated item and its rating."
            elif intent == 'price_low':
                sorting_context = "User asked for the CHEAPEST/LOWEST PRICE option. Highlight the most affordable item."
            elif intent == 'price_high':
                sorting_context = "User asked for PREMIUM/MOST EXPENSIVE items. Highlight the top-priced option."
            elif intent == 'popularity':
                sorting_context = "User asked for the MOST POPULAR item. Highlight the trending/most popular option."
        
        prompt = f"""
User asked: "{user_query}"

Retrieved results (sorted by relevance):
{formatted_items}

{sorting_context}

Act as a helpful Sri Lankan shopping assistant.
Read the retrieved listings and give a short direct recommendation in Sinhala or Singlish.
ALWAYS mention the winning item (Item #1) explicitly - state its rating, price, and why it best matches the user's request.
Keep it concise (2-3 sentences max).
Focus on the TOP ITEM as the primary recommendation, and give a clear reason why it's the best choice.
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
    """
    Main Agent Runner with Intent Detection & Smart Sorting Pipeline.
    
    Flow:
    1. Detect user's sorting intent (rating, price, popularity, etc.)
    2. Search live social media
    3. Enrich items with metadata (ratings, scores)
    4. Sort by detected intent
    5. Generate AI response highlighting top item
    """
    try:
        # Step 1: Detect sorting intent
        sort_intent = detect_sorting_intent(query)
        print(f"🔍 Detected Intent: {sort_intent['intent']} | Keywords: {sort_intent['keywords']}")
        
        # Step 2: Retrieve results from social media
        results = search_live_social_media(query)
        
        if not results:
            return {
                "intent": {"raw_query": query, "sorting_intent": sort_intent},
                "results": [],
                "message": "සමාවෙන්න, ඔයාගේ සෙවුමට ගැළපෙන දෙයක් දැනට නොමැත.",
            }
        
        # Step 3: Enrich items with metadata (ratings, popularity scores)
        enriched_results = add_metadata_to_items(results)
        
        # Step 4: Sort items based on detected intent
        sorted_results = sort_items_by_intent(enriched_results, sort_intent)
        
        # Step 5: Generate AI recommendation (emphasizing top item)
        ai_message = generate_ai_chat_response(query, sorted_results, sort_intent)
        
        print(f"✅ Agent Execution Complete | Total Results: {len(sorted_results)}")
        print(f"📌 Top Item: {sorted_results[0].get('title', 'N/A')} | Rating: {sorted_results[0].get('rating', 'N/A')}/5.0")
        
        return {
            "intent": {
                "raw_query": query,
                "sorting_intent": sort_intent['intent'],
                "sorting_keywords": sort_intent['keywords']
            },
            "results": sorted_results,
            "message": ai_message,
            "ai_summary": ai_message,  # For frontend compatibility
            "top_item_metadata": {
                "title": sorted_results[0].get('title'),
                "rating": sorted_results[0].get('rating'),
                "popularity_score": sorted_results[0].get('popularity_score'),
                "price": sorted_results[0].get('price'),
            } if sorted_results else None
        }
        
    except Exception as e:
        print(f"Agent Execution Error: {e}")
        return {
            "intent": {"raw_query": query},
            "results": [],
            "message": "සමාවෙන්න, සෙවුම අතරතුර දෝෂයක් සිදු වුණා.",
        }