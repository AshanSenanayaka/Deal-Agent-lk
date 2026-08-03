# Intelligent Sorting & Filtering System

## Overview
The Deal Agent now supports intelligent sorting and filtering based on user intent detection. When users ask for specific criteria (highest rating, lowest price, etc.), the system automatically detects the intent, sorts results accordingly, and provides an AI recommendation highlighting the top-ranked item.

---

## 1. Intent Detection Pipeline

### Supported Intent Types

#### 1.1 **Rating Intent** (`rating`)
User wants to see items with the **highest rating/best reviews**.

**Example Queries:**
- English: *"highest rating items"*, *"best rated bags"*, *"top rated electronics"*
- Sinhala: *"rating තියෙන එක"*, *"mewagen rating එකම වැඩිම"*
- Singlish: *"rating thiyena eka"*, *"best reviews"*

**Response Behavior:**
- Sorts items by rating (highest first)
- AI recommends Item #1 with explicit rating mention
- Example: *"ඉතාම හොඳ rating තියෙන්නේ XYZ bag එක, rating 4.9/5 එක ඔයාට."*

#### 1.2 **Price (Low) Intent** (`price_low`)
User wants the **cheapest/most affordable** option.

**Example Queries:**
- English: *"cheapest bags"*, *"under 2000 LKR"*, *"budget options"*
- Sinhala: *"කුඩා මිල"*, *"අඩු මිල"*, *"සවතයින්"*
- Singlish: *"sasto"*, *"cheap eka"*, *"budget"*

**Response Behavior:**
- Sorts items by price (lowest first)
- AI highlights the cheapest option
- Example: *"එකම සාපේක්ෂ බැගයි XYZ එක, ඉතාම සතුටුයි, රු. 1500 විතරයි."*

#### 1.3 **Price (High) Intent** (`price_high`)
User wants **premium/luxury** items.

**Example Queries:**
- English: *"most expensive"*, *"premium items"*, *"luxury bags"*
- Sinhala: *"සුපිරි දෙයක්"*, *"ඉතා මිල"*

**Response Behavior:**
- Sorts items by price (highest first)
- AI recommends premium option
- Example: *"ඉතාම සුපිරි option එක ABC premium bag එක, රු. 15000 ඔයාට."*

#### 1.4 **Popularity Intent** (`popularity`)
User wants the **most popular/trending** item.

**Example Queries:**
- English: *"most popular"*, *"trending now"*, *"best seller"*
- Sinhala: *"වැඩිම popular"*, *"trending"*
- Singlish: *"trending eka"*, *"piracy"* (most viewed/popular)

**Response Behavior:**
- Sorts items by popularity score (highest first)
- AI recommends trending item
- Example: *"දැනට ඉතාම popular එක XYZ bag එක, බොහෝ දෙනා මිලට ගෙනම තිබෙනවා."*

---

## 2. Data Flow Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                    User Query (Multilingual)                  │
└──────────────────────┬───────────────────────────────────────┘
                       │
                       ▼
        ┌──────────────────────────────────┐
        │   1. Intent Detection            │
        │   detect_sorting_intent()        │
        │   - Extract intent keywords      │
        │   - Classify: rating/price/pop   │
        └──────────────────┬───────────────┘
                           │
                           ▼
        ┌──────────────────────────────────┐
        │   2. Live Search                 │
        │   search_live_social_media()     │
        │   - Serper API (Images, Organic) │
        │   - Extract price from snippet   │
        └──────────────────┬───────────────┘
                           │
                           ▼
        ┌──────────────────────────────────┐
        │   3. Metadata Enrichment         │
        │   add_metadata_to_items()        │
        │   - Extract/infer ratings        │
        │   - Calculate popularity score   │
        │   - Add search rank              │
        └──────────────────┬───────────────┘
                           │
                           ▼
        ┌──────────────────────────────────┐
        │   4. Smart Sorting               │
        │   sort_items_by_intent()         │
        │   - Sort by detected criteria    │
        │   - Highest/lowest first         │
        └──────────────────┬───────────────┘
                           │
                           ▼
        ┌──────────────────────────────────┐
        │   5. AI Recommendation           │
        │   generate_ai_chat_response()    │
        │   - Format items for LLM         │
        │   - Emphasize top item           │
        │   - Generate multilingual reply  │
        └──────────────────┬───────────────┘
                           │
                           ▼
        ┌──────────────────────────────────┐
        │   API Response                   │
        │   {results, ai_summary, metadata}│
        └──────────────────────────────────┘
                           │
                           ▼
        ┌──────────────────────────────────┐
        │   Frontend Display               │
        │   - AI Recommendation Box        │
        │   - Sorted Item Cards            │
        └──────────────────────────────────┘
```

---

## 3. Key Functions

### 3.1 `detect_sorting_intent(query: str) -> dict`

**Purpose:** Identifies sorting intent from user query.

**Input:**
```python
query = "mewagen wadima rating thiyena eka filter karala denna"
```

**Output:**
```python
{
    'intent': 'rating',                          # Detected sorting type
    'keywords': ['rating thiyena', 'mewagen'],   # Matched keywords
    'is_sorting_query': True                     # Is this a sorting query?
}
```

**Supported Keywords:**
| Intent | English | Sinhala | Singlish |
|--------|---------|---------|----------|
| **rating** | rating, highest rating, best rated | rating තියෙන, mewagen | rating thiyena |
| **price_low** | cheapest, under, budget | කුඩා මිල, අඩු මිල | sasto, cheap |
| **price_high** | premium, luxury, most expensive | සුපිරි දෙයක් | luxury |
| **popularity** | popular, trending, best seller | popular එක, trending | trending eka, piracy |

---

### 3.2 `add_metadata_to_items(items: list) -> list`

**Purpose:** Enriches search results with ratings and popularity scores.

**Input:**
```python
[
    {"title": "Bag A", "price": 5000, "description": "4.8/5 rating"},
    {"title": "Bag B", "price": 2000, "description": "Lorem ipsum"}
]
```

**Output:**
```python
[
    {
        "title": "Bag A",
        "price": 5000,
        "description": "4.8/5 rating",
        "rating": 4.8,              # Extracted from description
        "popularity_score": 4.9,    # Position-based (earlier = higher)
        "search_rank": 1
    },
    {
        "title": "Bag B",
        "price": 2000,
        "description": "Lorem ipsum",
        "rating": 4.7,              # Inferred from position
        "popularity_score": 4.6,    # Derived from rank
        "search_rank": 2
    }
]
```

**Rating Extraction Logic:**
1. Tries to extract explicit rating from description (e.g., "4.8/5", "★★★★")
2. Falls back to position-based inference:
   - Rank 0-1: 4.9-5.0 rating
   - Rank 2-3: 4.5-4.7 rating
   - Rank 4+: 4.0-4.4 rating

---

### 3.3 `sort_items_by_intent(items: list, sort_intent: dict) -> list`

**Purpose:** Sorts items based on detected user intent.

**Sorting Rules:**

| Intent | Sort Key | Order |
|--------|----------|-------|
| **rating** | `rating` | Descending (highest first) |
| **price_low** | `price` | Ascending (lowest first) |
| **price_high** | `price` | Descending (highest first) |
| **popularity** | `popularity_score` | Descending (highest first) |
| **None** | Search rank | Original order (relevance) |

**Example:**
```python
# Input: 3 items with various ratings
items = [
    {"title": "A", "rating": 4.5},
    {"title": "B", "rating": 4.9},
    {"title": "C", "rating": 4.7}
]
sort_intent = {'intent': 'rating'}

# Output: Sorted by rating DESC
result = [
    {"title": "B", "rating": 4.9},  # #1
    {"title": "C", "rating": 4.7},  # #2
    {"title": "A", "rating": 4.5}   # #3
]
```

---

### 3.4 `format_items_for_llm_context(items: list) -> str`

**Purpose:** Formats items with structured metadata for LLM processing.

**Output Example:**
```
Item 1: Premium Leather Backpack
  Rating: 4.9/5.0
  Price: Rs. 8500
  Platform: Facebook Marketplace
  Description: High quality genuine leather with laptop compartment...
  Popularity Score: 4.9/5.0

Item 2: Canvas School Bag
  Rating: 4.7/5.0
  Price: Rs. 3500
  Platform: Instagram
  Description: Durable canvas material perfect for students...
  Popularity Score: 4.6/5.0
```

---

### 3.5 `generate_ai_chat_response(query, results, sort_intent) -> str`

**Purpose:** Generates an AI recommendation emphasizing the top-ranked item.

**Logic:**
1. Formats top 4 items with metadata
2. Adds sorting context to LLM prompt
3. Instructs LLM to explicitly mention top item
4. Returns Sinhala/Singlish recommendation

**LLM Prompt Injection:**
- If `intent == 'rating'`: *"User specifically asked for items with HIGHEST RATING. Emphasize the top-rated item and its rating."*
- If `intent == 'price_low'`: *"User asked for CHEAPEST option. Highlight the most affordable item."*
- If `intent == 'popularity'`: *"User asked for MOST POPULAR item. Highlight the trending option."*

**Example Response:**
```
ඉතාම හොඳ rating එකක් ඇත්තෙ Premium Leather Backpack එක, 
4.9/5 ගිණුම එක තිබෙනවා. එක දිනට ගිණුම දෙවරක්ටත් වැඩිය 
ඔයාට එක ඒකම නිර්දේශ කරන්න පුළුවන්.
```

---

## 4. API Response Structure

### Endpoint: `POST /api/search`

**Request:**
```json
{
  "query": "mewagen wadima rating thiyena eka"
}
```

**Response:**
```json
{
  "intent": {
    "raw_query": "mewagen wadima rating thiyena eka",
    "sorting_intent": "rating",
    "sorting_keywords": ["rating thiyena", "mewagen"]
  },
  "results": [
    {
      "id": "img_0",
      "title": "Premium Leather Backpack",
      "price": 8500,
      "rating": 4.9,
      "popularity_score": 4.9,
      "search_rank": 1,
      "platform": "Facebook",
      "description": "...",
      "post_url": "...",
      "image": "..."
    },
    { /* Item 2, sorted */ },
    { /* Item 3, sorted */ }
  ],
  "message": "ඉතාම හොඳ rating එකක් ඇත්තෙ Premium Leather Backpack එක...",
  "ai_summary": "ඉතාම හොඳ rating එකක් ඇත්තෙ Premium Leather Backpack එක...",
  "top_item_metadata": {
    "title": "Premium Leather Backpack",
    "rating": 4.9,
    "popularity_score": 4.9,
    "price": 8500
  }
}
```

---

## 5. Frontend Integration

### 5.1 Display Top Item Metadata

```jsx
{response && (
  <div style={styles.aiSummaryBox}>
    <div style={styles.aiSummaryLabel}>
      {language === 'en' ? 'AI RECOMMENDATION' : 'AI නිර්දේශ'}
    </div>
    {response.top_item_metadata && (
      <div style={{fontSize: '12px', marginBottom: '8px', color: '#d4af37'}}>
        ⭐ {response.top_item_metadata.title} | 
        Rating: {response.top_item_metadata.rating}/5.0
      </div>
    )}
    <p style={styles.summaryText}>{response.ai_summary}</p>
  </div>
)}
```

### 5.2 Display Sorted Items

Items are already sorted by intent, so display them in order:

```jsx
{response.results.map((item, idx) => (
  <div key={item.id} style={styles.listingCard}>
    <div style={{fontSize: '11px', color: '#d4af37', marginBottom: '4px'}}>
      #{idx + 1} | Rating: {item.rating}/5.0 | Popular: {item.popularity_score}/5.0
    </div>
    {/* Rest of card */}
  </div>
))}
```

---

## 6. Testing Examples

### Test Case 1: Rating Intent (Sinhala)
```
User Query: "mewagen wadima rating thiyena eka filter karala denna"
Expected: Items sorted by rating DESC, AI highlights top-rated item
```

### Test Case 2: Price Intent (Singlish)
```
User Query: "sasto bag da, rupiyal 2000 ta"
Expected: Items sorted by price ASC, AI recommends cheapest option
```

### Test Case 3: Popularity Intent
```
User Query: "trending bags now"
Expected: Items sorted by popularity DESC, AI recommends trending item
```

### Test Case 4: No Sorting Intent
```
User Query: "bags for office"
Expected: Items in default order (search relevance), normal AI recommendation
```

---

## 7. Extending the System

### Add New Intent Type

1. **Update `detect_sorting_intent()`:**
```python
intent_keywords = {
    'new_intent': ['keyword1', 'keyword2', 'sinhala_keyword'],
}
```

2. **Update `sort_items_by_intent()`:**
```python
elif intent == 'new_intent':
    return sorted(items, key=lambda x: x.get('new_field'), reverse=True)
```

3. **Update `generate_ai_chat_response()`:**
```python
if intent == 'new_intent':
    sorting_context = "User asked for [NEW CRITERIA]. Highlight..."
```

### Add New Language Support

1. Add keywords to `detect_sorting_intent()` in desired language
2. Update `translations` dict in `App.jsx` with new language
3. Test with multilingual test queries

---

## 8. Limitations & Future Improvements

### Current Limitations:
- Ratings are mostly inferred from search position (Serper API doesn't return ratings)
- No real database integration (currently Serper API search)
- Popularity score is basic (based on search rank)

### Future Improvements:
1. **Real Rating Integration:**
   - Scrape actual ratings from Facebook/Instagram posts
   - Integrate with review APIs

2. **Database Integration:**
   - Store listings with user ratings
   - Track popular items over time
   - Enable persistent sorting/filtering

3. **Enhanced Scoring:**
   - Machine learning model for popularity prediction
   - Time-based trending (items popular in last 24h)
   - Category-specific scoring

4. **More Intent Types:**
   - Location-based filtering
   - Availability/stock status
   - Seller ratings
   - Delivery time

---

## 9. Troubleshooting

### Issue: Intent not detected
**Solution:** Check if keywords are in `detect_sorting_intent()`. Add new keywords if needed.

### Issue: Items not sorted correctly
**Solution:** Verify `sort_items_by_intent()` is called after `add_metadata_to_items()`.

### Issue: AI not mentioning top item
**Solution:** Check `generate_ai_chat_response()` is receiving `sort_intent` parameter.

### Issue: Empty results for sorting query
**Solution:** Ensure Serper API is returning items; check network/API key.

---

## 10. Summary

The intelligent sorting system provides:
✅ Multilingual intent detection
✅ Automatic result sorting by user criteria
✅ AI recommendations highlighting top items
✅ Structured metadata in API response
✅ Easy extension for new intent types

For production deployment, consider integrating real database ratings and implementing feedback loops to improve scoring accuracy.
