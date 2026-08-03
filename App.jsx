import React, { useState } from 'react';

// Language translations
const translations = {
  en: {
    title: 'What Can Deal Agent Help You Find Today?',
    subtitle: 'Search for products, deals, and recommendations',
    searching: 'Searching social media listings...',
    noResults: 'No listings found.',
    budget: 'Budget Items',
    electronics: 'Electronics',
    fashion: 'Fashion',
    surprise: 'Surprise Me',
    placeholder: 'Ask anything you want...',
    recommendation: 'AI RECOMMENDATION',
    priceOnRequest: 'Price on Request',
    viewPost: 'View Post',
    viewListing: 'View Listing',
  },
  si: {
    title: 'අද ඩීල් ඒජන්ට් ඔබට කුමක් සොයා ගැනීමට උපකාර කළ හැකිද?',
    subtitle: 'නිෂ්පාදන, ඉතුරුම්, සහ නිර්දේශ සඳහා සොයන්න',
    searching: 'සමාජ මාධ්‍ය ලැයිස්තු සෙවීම...',
    noResults: 'ලැයිස්තු නොමැත.',
    budget: '🎒 අර්ධ ප්‍රමාණ',
    electronics: '📱 ඉලෙක්ට්‍රොනිකා',
    fashion: '👕 ફેશન',
    surprise: '🎁 සිසිල් කරන්න',
    placeholder: 'ඔබ කිසිවක් ඇසන්න...',
    recommendation: 'AI නිර්දේශ',
    priceOnRequest: 'ඉල්ලීම මත මිල',
    viewPost: 'පසුවට බලන්න',
    viewListing: 'ලැයිස්තුව බලන්න',
  },
  ta: {
    title: 'டீல் ஏஜென்ட் இன்று உங்களுக்கு என்ன கண்டுபிடிக்க உதவக்கூடும்?',
    subtitle: 'பொருட்கள், ஒப்பந்தங்கள் மற்றும் பரிந்துரைகளைத் தேடுங்கள்',
    searching: 'சமூக ஊடக பட்டியல்களைத் தேடுகிறது...',
    noResults: 'பட்டியல்கள் எதுவும் கிடைக்கவில்லை.',
    budget: '🎒 பட்ജெட் உருப்படிகள்',
    electronics: '📱 எலக்ட்ரானிக்ஸ்',
    fashion: '👕 ફેશન',
    surprise: '🎁 என்னை ஆச்சரியம் செய்யுங்கள்',
    placeholder: 'நீங்கள் விரும்பிய எதையும் கேளுங்கள்...',
    recommendation: 'AI பரிந்துரை',
    priceOnRequest: 'கோரிக்கையின் மீது விலை',
    viewPost: 'இடுகையைக் பார்க்கவும்',
    viewListing: 'பட்டியலைக் பார்க்கவும்',
  },
};

function App() {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState(null);
  const [error, setError] = useState(null);
  const [language, setLanguage] = useState('en');
  const [showLanguageMenu, setShowLanguageMenu] = useState(false);
  
  const t = translations[language];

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
          <div style={{ position: 'relative' }}>
            <span 
              style={styles.navIcon}
              onClick={() => setShowLanguageMenu(!showLanguageMenu)}
            >
              🌐
            </span>
            {showLanguageMenu && (
              <div style={styles.languageMenu}>
                <button 
                  style={styles.languageOption(language === 'en')}
                  onClick={() => { setLanguage('en'); setShowLanguageMenu(false); }}
                >
                  English
                </button>
                <button 
                  style={styles.languageOption(language === 'si')}
                  onClick={() => { setLanguage('si'); setShowLanguageMenu(false); }}
                >
                  Sinhala
                </button>
                <button 
                  style={styles.languageOption(language === 'ta')}
                  onClick={() => { setLanguage('ta'); setShowLanguageMenu(false); }}
                >
                  Tamil
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Box */}
      <div style={styles.card}>
        
        {/* Default Welcome State */}
        {!response && !loading && !error && (
          <div style={styles.welcomeContainer}>
            <h1 style={styles.welcomeTitle}>{t.title}</h1>
            <p style={styles.welcomeSubtitle}>{t.subtitle}</p>
          </div>
        )}

        {/* Loading Spinner / State */}
        {loading && (
          <div style={styles.loadingContainer}>
            <div style={styles.spinner}></div>
            <p style={styles.loadingText}>{t.searching} 🔎</p>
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
              <div style={styles.aiSummaryLabel}>{t.recommendation}</div>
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
                      {item.price ? `Rs. ${item.price.toLocaleString()}` : t.priceOnRequest}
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
                        {t.viewPost} 🔗
                      </a>
                    ) : (
                      <a
                        href={item.link || "#"}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={styles.actionButton}
                      >
                        {t.viewListing} 🔗
                      </a>
                    )}
                  </div>
                ))
              ) : (
                <p style={styles.noResults}>{t.noResults}</p>
              )}
            </div>
          </div>
        )}

        {/* Quick Action Buttons */}
        {!response && !loading && !error && (
          <div style={styles.actionButtonsRow}>
            <button style={styles.actionBtn} onClick={() => setQuery('Budget bags under 2000')}>
              🎒 {t.budget}
            </button>
            <button style={styles.actionBtn} onClick={() => setQuery('Electronics deals today')}>
              📱 {t.electronics}
            </button>
            <button style={styles.actionBtn} onClick={() => setQuery('Fashion trends Sri Lanka')}>
              👕 {t.fashion}
            </button>
            <button style={styles.actionBtn} onClick={() => setQuery('Best deals nearby')}>
              🎁 {t.surprise}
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
              placeholder={t.placeholder}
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

// Premium Dark Theme Styling with Gold Accents
const styles = {
  container: {
    minHeight: '100vh',
    backgroundColor: '#0a0e1a',
    background: 'linear-gradient(135deg, #0a0e1a 0%, #1a1f3a 40%, #2d1b4e 100%)',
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
    background: 'linear-gradient(135deg, #d4af37 0%, #f4d03f 100%)',
    backgroundClip: 'text',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
  },
  navIcons: {
    display: 'flex',
    gap: '20px',
    fontSize: '18px',
  },
  navIcon: {
    cursor: 'pointer',
    transition: 'transform 0.2s',
  },
  languageMenu: {
    position: 'absolute',
    top: '40px',
    right: 0,
    backgroundColor: 'rgba(15, 20, 35, 0.95)',
    border: '1px solid rgba(212, 175, 55, 0.3)',
    borderRadius: '12px',
    padding: '8px 0',
    boxShadow: '0 8px 24px rgba(0, 0, 0, 0.5)',
    zIndex: 1000,
  },
  languageOption: (isActive) => ({
    display: 'block',
    width: '100%',
    padding: '10px 20px',
    border: 'none',
    backgroundColor: isActive ? 'rgba(212, 175, 55, 0.2)' : 'transparent',
    color: isActive ? '#d4af37' : '#e0e7ff',
    cursor: 'pointer',
    fontSize: '13px',
    textAlign: 'left',
    transition: 'all 0.2s',
    borderLeft: isActive ? '3px solid #d4af37' : '3px solid transparent',
    paddingLeft: '17px',
  }),
  card: {
    backgroundColor: 'rgba(20, 25, 45, 0.9)',
    backdropFilter: 'blur(20px)',
    borderRadius: '24px',
    width: '100%',
    maxWidth: '700px',
    padding: '40px',
    boxShadow: '0 12px 48px rgba(0, 0, 0, 0.4), 0 0 60px rgba(212, 175, 55, 0.08)',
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
    background: 'linear-gradient(135deg, #e0e7ff 0%, #d4af37 100%)',
    backgroundClip: 'text',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    margin: 0,
    lineHeight: '1.3',
  },
  welcomeSubtitle: {
    fontSize: '14px',
    color: '#b0b8d0',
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
    border: '3px solid rgba(212, 175, 55, 0.2)',
    borderTop: '3px solid #d4af37',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
  },
  loadingText: {
    color: '#b0b8d0',
    fontSize: '14px',
  },
  errorContainer: {
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    border: '1px solid rgba(212, 175, 55, 0.3)',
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
    background: 'linear-gradient(135deg, rgba(212, 175, 55, 0.1) 0%, rgba(212, 175, 55, 0.05) 100%)',
    border: '1px solid rgba(212, 175, 55, 0.3)',
    borderRadius: '12px',
    padding: '14px 16px',
    marginBottom: '16px',
  },
  aiSummaryLabel: {
    fontSize: '11px',
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: '1px',
    color: '#d4af37',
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
    backgroundColor: 'rgba(35, 42, 65, 0.7)',
    border: '1px solid rgba(212, 175, 55, 0.15)',
    borderRadius: '12px',
    padding: '12px',
    overflow: 'hidden',
    transition: 'all 0.2s',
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
    color: '#d4af37',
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
    color: '#d4af37',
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
    background: 'linear-gradient(135deg, #d4af37 0%, #f4d03f 100%)',
    color: '#0a0e1a',
    textDecoration: 'none',
    padding: '8px 12px',
    borderRadius: '6px',
    fontSize: '12px',
    fontWeight: '600',
    transition: 'all 0.2s',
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
    background: 'linear-gradient(135deg, rgba(212, 175, 55, 0.2) 0%, rgba(212, 175, 55, 0.1) 100%)',
    color: '#d4af37',
    border: '1px solid rgba(212, 175, 55, 0.4)',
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
    backgroundColor: 'rgba(35, 42, 65, 0.9)',
    border: '1px solid rgba(212, 175, 55, 0.2)',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)',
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
    background: 'linear-gradient(135deg, #d4af37 0%, #f4d03f 100%)',
    color: '#0a0e1a',
    padding: '8px 12px',
    borderRadius: '999px',
    fontSize: '16px',
    fontWeight: 'bold',
    cursor: 'pointer',
    transition: 'all 0.2s',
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