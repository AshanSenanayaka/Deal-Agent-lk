import React, { useState } from 'react';

function App() {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState(null);
  const [error, setError] = useState(null);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch('http://127.0.0.1:8000/api/search', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ query }),
      });

      if (!res.ok) {
        throw new Error('Server response was not ok');
      }

      const data = await res.json();
      setResponse(data);
    } catch (err) {
      console.error(err);
      setError("Couldn't reach the search agent. Is the backend running?");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      {/* Header Section */}
      <header style={styles.header}>
        <span style={styles.subTitle}>SOCIAL</span>
        <h1 style={styles.title}>RETRIEVAL AGENT</h1>
        <p style={styles.tagline}>Marketplace · Instagram · TikTok · multilingual queries</p>
      </header>

      {/* Main Content Box */}
      <div style={styles.card}>
        
        {/* Default Welcome Prompt */}
        {!response && !loading && !error && (
          <div style={styles.welcomeBox}>
            Ask me in English, Singlish, Sinhala, or Tamil — e.g. "football boots for Rs 4500" or "rupiyal 2000 ta bag".
          </div>
        )}

        {/* Loading Spinner / State */}
        {loading && (
          <div style={styles.loadingBox}>
            Searching live social media listings... 🔎
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div style={styles.errorBox}>
            {error}
          </div>
        )}

        {/* Search Results Display */}
        {response && (
          <div style={styles.resultsContainer}>
            <div style={styles.aiSummaryBox}>
              <div style={styles.aiSummaryLabel}>AI Summary</div>
              <p style={styles.messageText}>{response.ai_summary || response.message}</p>
            </div>

            <div style={styles.listingsGrid}>
              {response.results && response.results.length > 0 ? (
                response.results.map((item, index) => (
                  <div key={item.id || index} style={styles.listingCard}>
                    
                    {/* Image Preview (If available) */}
                    {item.image && item.image !== "https://via.placeholder.com/150?text=No+Image" && (
                      <div style={styles.imageContainer}>
                        <img 
                          src={item.image || "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&auto=format&fit=crop"} 
                          alt={item.title} 
                          referrerPolicy="no-referrer"
                          style={styles.cardImage} 
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&auto=format&fit=crop";
                          }}
                        />
                      </div>
                    )}

                    <div style={styles.badge}>{item.platform || "Social Search"}</div>

                    <h3 style={styles.cardTitle}>{item.title}</h3>

                    <p style={styles.cardPrice}>
                      {item.price ? `Rs. ${item.price.toLocaleString()}` : "Price on Request"}
                    </p>

                    {item.description && (
                      <p style={styles.cardSnippet}>{item.description}</p>
                    )}

                    {/* Phone Number */}
                    {item.phone && item.phone !== "Not Provided" && (
                      <p style={styles.phoneText}>
                        📞 <strong>Contact:</strong> <a href={`tel:${item.phone}`} style={styles.phoneLink}>{item.phone}</a>
                      </p>
                    )}

                    {/* Direct Clickable Link */}
                    {item.post_url ? (
                      <a
                        href={item.post_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={styles.actionButton}
                      >
                        View Post / Marketplace 🔗
                      </a>
                    ) : (
                      <a
                        href={item.link || "#"}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={styles.actionButton}
                      >
                        View Listing 🔗
                      </a>
                    )}
                  </div>
                ))
              ) : (
                <p style={{ textAlign: 'center', color: '#666' }}>No listings found.</p>
              )}
            </div>
          </div>
        )}

        {/* Search Input Form */}
        <form onSubmit={handleSearch} style={styles.searchForm}>
          <div style={styles.messageBar}>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ask for a product, budget, or style..."
              style={styles.input}
            />
            <button type="submit" disabled={loading} style={styles.sendButton}>
              {loading ? '…' : 'Send'}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}

// Custom Styling for Dark Green Theme
const styles = {
  container: {
    minHeight: '100vh',
    backgroundColor: '#0c2417',
    backgroundImage: 'repeating-linear-gradient(0deg, #0c2417, #0c2417 40px, #102d1d 40px, #102d1d 80px)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '20px',
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
  },
  header: {
    border: '2px solid #d4a373',
    padding: '15px 40px',
    borderRadius: '4px',
    textAlign: 'center',
    marginBottom: '20px',
    backgroundColor: 'rgba(12, 36, 23, 0.9)',
    boxShadow: '0 4px 10px rgba(0,0,0,0.3)',
  },
  subTitle: {
    color: '#d4a373',
    fontSize: '12px',
    letterSpacing: '4px',
    fontWeight: 'bold',
  },
  title: {
    color: '#ffffff',
    fontSize: '36px',
    margin: '5px 0',
    letterSpacing: '2px',
    fontWeight: '800',
  },
  tagline: {
    color: '#a0a0a0',
    fontSize: '13px',
    margin: 0,
  },
  card: {
    backgroundColor: '#f9f6f0',
    borderRadius: '12px',
    width: '100%',
    maxWidth: '650px',
    padding: '25px',
    boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
    maxHeight: '80vh',
    display: 'flex',
    flexDirection: 'column',
  },
  welcomeBox: {
    backgroundColor: '#ffffff',
    padding: '15px 20px',
    borderRadius: '8px',
    border: '1px solid #e0e0e0',
    color: '#333',
    fontSize: '14px',
    marginBottom: '20px',
  },
  loadingBox: {
    textAlign: 'center',
    padding: '30px',
    color: '#2d6a4f',
    fontWeight: 'bold',
  },
  errorBox: {
    backgroundColor: '#ffe3e3',
    color: '#d63031',
    padding: '12px',
    borderRadius: '6px',
    marginBottom: '15px',
    fontSize: '14px',
  },
  resultsContainer: {
    overflowY: 'auto',
    paddingRight: '5px',
    marginBottom: '15px',
    flexGrow: 1,
  },
  aiSummaryBox: {
    backgroundColor: '#f0f7f3',
    border: '1px solid #b7e4c7',
    borderRadius: '10px',
    padding: '12px 14px',
    marginBottom: '15px',
  },
  aiSummaryLabel: {
    fontSize: '11px',
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: '1px',
    color: '#2d6a4f',
    marginBottom: '4px',
  },
  messageText: {
    fontWeight: '600',
    color: '#1b4332',
    fontSize: '14px',
    margin: 0,
  },
  listingsGrid: {
    display: 'flex',
    flexDirection: 'column',
    gap: '15px',
  },
  listingCard: {
    backgroundColor: '#ffffff',
    border: '1px dashed #b7e4c7',
    borderRadius: '8px',
    padding: '15px',
    position: 'relative',
  },
  imageContainer: {
    width: '100%',
    maxHeight: '180px',
    overflow: 'hidden',
    borderRadius: '6px',
    marginBottom: '10px',
  },
  cardImage: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  badge: {
    display: 'inline-block',
    fontSize: '10px',
    fontWeight: 'bold',
    textTransform: 'uppercase',
    color: '#d4a373',
    marginBottom: '5px',
  },
  cardTitle: {
    fontSize: '16px',
    color: '#2d6a4f',
    margin: '0 0 5px 0',
  },
  cardPrice: {
    fontSize: '18px',
    fontWeight: 'bold',
    color: '#1b4332',
    margin: '0 0 8px 0',
  },
  cardSnippet: {
    fontSize: '12px',
    color: '#555',
    lineHeight: '1.4',
    marginBottom: '10px',
  },
  phoneText: {
    fontSize: '13px',
    color: '#2d6a4f',
    margin: '5px 0 10px 0',
  },
  phoneLink: {
    color: '#1b4332',
    fontWeight: 'bold',
    textDecoration: 'underline',
  },
  actionButton: {
    display: 'block',
    textAlign: 'center',
    backgroundColor: '#2d6a4f',
    color: '#ffffff',
    textDecoration: 'none',
    padding: '10px',
    borderRadius: '6px',
    fontSize: '13px',
    fontWeight: 'bold',
    transition: 'background-color 0.2s',
  },
  searchForm: {
    marginTop: 'auto',
  },
  messageBar: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '8px 10px',
    borderRadius: '999px',
    backgroundColor: '#ffffff',
    border: '1px solid #d8e1d9',
    boxShadow: '0 6px 18px rgba(45, 106, 79, 0.12)',
  },
  input: {
    flex: 1,
    border: 'none',
    fontSize: '14px',
    outline: 'none',
    color: '#1f2937',
    background: 'transparent',
    padding: '4px 0',
  },
  sendButton: {
    border: 'none',
    backgroundColor: '#2d6a4f',
    color: '#ffffff',
    padding: '8px 14px',
    borderRadius: '999px',
    fontSize: '13px',
    fontWeight: 'bold',
    cursor: 'pointer',
  },
};

export default App;