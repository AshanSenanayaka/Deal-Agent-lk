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
      {/* Header/Navigation */}
      <header style={styles.navbar}>
        <div style={styles.navBrand}>DEAL AGENT</div>
        <div style={styles.navIcons}>
          <span style={styles.navIcon}>⚙️</span>
        </div>
      </header>

      {/* Main Content Box */}
      <div style={styles.card}>
        
        {/* Default Welcome State */}
        {!response && !loading && !error && (
          <div style={styles.welcomeContainer}>
            <h1 style={styles.welcomeTitle}>What Can Deal Agent Help You Find Today?</h1>
            <p style={styles.welcomeSubtitle}>Search for products, deals, and recommendations</p>
          </div>
        )}

        {/* Loading Spinner / State */}
        {loading && (
          <div style={styles.loadingContainer}>
            <div style={styles.spinner}></div>
            <p style={styles.loadingText}>Searching social media listings... 🔎</p>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div style={styles.errorContainer}>
            <p style={styles.errorText}>{error}</p>
          </div>
        )}

        {/* Search Results Display */}
        {response && (
          <div style={styles.resultsContainer}>
            <div style={styles.aiSummaryBox}>
              <div style={styles.aiSummaryLabel}>AI RECOMMENDATION</div>
              <p style={styles.summaryText}>{response.ai_summary || response.message}</p>
            </div>

            <div style={styles.listingsGrid}>
              {response.results && response.results.length > 0 ? (
                response.results.map((item, index) => (
                  <div key={item.id || index} style={styles.listingCard}>
                    {item.image && (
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

                    {item.post_url ? (
                      <a
                        href={item.post_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={styles.actionButton}
                      >
                        View Post 🔗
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
                <p style={styles.noResults}>No listings found.</p>
              )}
            </div>
          </div>
        )}

        {/* Quick Action Buttons */}
        {!response && !loading && !error && (
          <div style={styles.actionButtonsRow}>
            <button style={styles.actionBtn} onClick={() => setQuery('Budget bags under 2000')}>
              🎒 Budget Items
            </button>
            <button style={styles.actionBtn} onClick={() => setQuery('Electronics deals today')}>
              📱 Electronics
            </button>
            <button style={styles.actionBtn} onClick={() => setQuery('Fashion trends Sri Lanka')}>
              👕 Fashion
            </button>
            <button style={styles.actionBtn} onClick={() => setQuery('Best deals nearby')}>
              🎁 Surprise Me
            </button>
          </div>
        )}

        {/* Search Input Form */}
        <form onSubmit={handleSearch} style={styles.searchForm}>
          <div style={styles.messageBar}>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ask anything you want..."
              style={styles.input}
            />
            <button type="submit" disabled={loading} style={styles.sendButton}>
              {loading ? '...' : '→'}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}

// Modern Dark Theme Styling
const styles = {
  container: {
    minHeight: '100vh',
    backgroundColor: '#0f1419',
    background: 'linear-gradient(135deg, #0f1419 0%, #1a2332 50%, #162a4a 100%)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '20px',
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    position: 'relative',
    overflow: 'hidden',
  },
  navbar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '20px 40px',
    color: '#ffffff',
    zIndex: 10,
  },
  navBrand: {
    fontSize: '16px',
    fontWeight: '700',
    letterSpacing: '2px',
  },
  navIcons: {
    display: 'flex',
    gap: '20px',
    fontSize: '18px',
  },
  navIcon: {
    cursor: 'pointer',
  },
  card: {
    backgroundColor: 'rgba(30, 41, 59, 0.8)',
    backdropFilter: 'blur(10px)',
    border: '1px solid rgba(100, 150, 200, 0.2)',
    borderRadius: '20px',
    width: '100%',
    maxWidth: '700px',
    padding: '40px',
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3), 0 0 50px rgba(59, 130, 246, 0.1)',
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
    minHeight: '500px',
  },
  welcomeContainer: {
    textAlign: 'center',
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    gap: '12px',
  },
  welcomeTitle: {
    fontSize: '28px',
    fontWeight: '600',
    color: '#e0e7ff',
    margin: 0,
    lineHeight: '1.3',
  },
  welcomeSubtitle: {
    fontSize: '14px',
    color: '#9ca3af',
    margin: 0,
  },
  loadingContainer: {
    textAlign: 'center',
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    gap: '16px',
  },
  spinner: {
    width: '40px',
    height: '40px',
    border: '3px solid rgba(59, 130, 246, 0.2)',
    borderTop: '3px solid #3b82f6',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
  },
  loadingText: {
    color: '#a0aec0',
    fontSize: '14px',
  },
  errorContainer: {
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    border: '1px solid rgba(239, 68, 68, 0.3)',
    borderRadius: '10px',
    padding: '16px',
  },
  errorText: {
    color: '#fecaca',
    fontSize: '14px',
    margin: 0,
  },
  resultsContainer: {
    overflowY: 'auto',
    flex: 1,
    paddingRight: '8px',
  },
  aiSummaryBox: {
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
    border: '1px solid rgba(59, 130, 246, 0.3)',
    borderRadius: '12px',
    padding: '14px 16px',
    marginBottom: '16px',
  },
  aiSummaryLabel: {
    fontSize: '11px',
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: '1px',
    color: '#60a5fa',
    marginBottom: '6px',
  },
  summaryText: {
    fontSize: '14px',
    color: '#e0e7ff',
    margin: 0,
    lineHeight: '1.5',
  },
  listingsGrid: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  listingCard: {
    backgroundColor: 'rgba(51, 65, 85, 0.6)',
    border: '1px solid rgba(100, 150, 200, 0.15)',
    borderRadius: '12px',
    padding: '12px',
    overflow: 'hidden',
  },
  imageContainer: {
    width: '100%',
    maxHeight: '150px',
    overflow: 'hidden',
    borderRadius: '8px',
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
    fontWeight: '600',
    textTransform: 'uppercase',
    color: '#93c5fd',
    marginBottom: '6px',
  },
  cardTitle: {
    fontSize: '15px',
    color: '#e0e7ff',
    margin: '0 0 4px 0',
    fontWeight: '600',
  },
  cardPrice: {
    fontSize: '16px',
    fontWeight: '700',
    color: '#60a5fa',
    margin: '0 0 6px 0',
  },
  cardSnippet: {
    fontSize: '12px',
    color: '#cbd5e1',
    lineHeight: '1.4',
    marginBottom: '8px',
  },
  actionButton: {
    display: 'block',
    textAlign: 'center',
    backgroundColor: '#3b82f6',
    color: '#ffffff',
    textDecoration: 'none',
    padding: '8px 12px',
    borderRadius: '6px',
    fontSize: '12px',
    fontWeight: '600',
    transition: 'background-color 0.2s',
  },
  noResults: {
    textAlign: 'center',
    color: '#9ca3af',
    fontSize: '14px',
  },
  actionButtonsRow: {
    display: 'flex',
    gap: '10px',
    justifyContent: 'center',
    flexWrap: 'wrap',
    marginBottom: '16px',
  },
  actionBtn: {
    backgroundColor: 'rgba(59, 130, 246, 0.15)',
    color: '#93c5fd',
    border: '1px solid rgba(59, 130, 246, 0.3)',
    padding: '8px 16px',
    borderRadius: '999px',
    fontSize: '12px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  searchForm: {
    marginTop: 'auto',
  },
  messageBar: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '10px 14px',
    borderRadius: '999px',
    backgroundColor: 'rgba(51, 65, 85, 0.8)',
    border: '1px solid rgba(100, 150, 200, 0.3)',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.2)',
  },
  input: {
    flex: 1,
    border: 'none',
    fontSize: '14px',
    outline: 'none',
    color: '#e0e7ff',
    backgroundColor: 'transparent',
    padding: '4px 0',
  },
  sendButton: {
    border: 'none',
    backgroundColor: '#3b82f6',
    color: '#ffffff',
    padding: '8px 12px',
    borderRadius: '999px',
    fontSize: '16px',
    fontWeight: 'bold',
    cursor: 'pointer',
    transition: 'background-color 0.2s',
  },
};

// Add keyframes for spinner animation
const style = document.createElement('style');
style.textContent = `
  @keyframes spin {
    to { transform: rotate(360deg); }
  }
`;
document.head.appendChild(style);

export default App;