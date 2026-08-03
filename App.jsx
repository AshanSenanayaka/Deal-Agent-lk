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
    greetingsReply: 'Hello! 👋 How can I help you find deals, products, or items today?',
  },
  si: {
    title: 'අද ඩීල් ඒජන්ට් මඟින් ඔබට සොයා ගැනීමට අවශ්‍ය කුමක්ද?',
    subtitle: 'නිෂ්පාදන, වට්ටම් සහ නිර්දේශ සඳහා සොයන්න',
    searching: 'සමාජ මාධ්‍ය ලැයිස්තු සෙවීම සිදුවේ...',
    noResults: 'ලැයිස්තුගත කිරීම් කිසිවක් හමු නොවීය.',
    budget: '🎒 අඩු මිල භාණ්ඩ',
    electronics: '📱 ඉලෙක්ට්‍රොනික',
    fashion: '👕 විලාසිතා',
    surprise: '🎁 පුදුම කරන්න',
    placeholder: 'ඔබට අවශ්‍ය ඕනෑම දෙයක් අසන්න...',
    recommendation: 'AI නිර්දේශය',
    priceOnRequest: 'මිල ගණන් විමසන්න',
    viewPost: 'සටහන බලන්න',
    viewListing: 'ලැයිස්තුව බලන්න',
    greetingsReply: 'හලෝ! 👋 අද ම මට ඔබට මොන වගේ භාණ්ඩ හෝ ඩීල්ස් සොයා ගැනීමටද උදව් කළ හැක්කේ?',
  },
  ta: {
    title: 'டீல் ஏஜென்ட் இன்று உங்களுக்கு என்ன கண்டுபிடிக்க உதவக்கூடும்?',
    subtitle: 'பொருட்கள், ஒப்பந்தங்கள் மற்றும் பரிந்துரைகளைத் தேடுங்கள்',
    searching: 'சமூக ஊடக பட்டியல்களைத் தேடுகிறது...',
    noResults: 'பட்டியல்கள் எதுவும் கிடைக்கவில்லை.',
    budget: '🎒 பட்ஜெட் பொருட்கள்',
    electronics: '📱 எலக்ட்ரானிக்ஸ்',
    fashion: '👕 ஃபேஷன்',
    surprise: '🎁 ஆச்சரியப்படுத்துங்கள்',
    placeholder: 'நீங்கள் விரும்பிய எதையும் கேளுங்கள்...',
    recommendation: 'AI பரிந்துரை',
    priceOnRequest: 'கோரிக்கையின் பேரில் விலை',
    viewPost: 'பதிவைப் பார்க்கவும்',
    viewListing: 'பட்டியலைப் பார்க்கவும்',
    greetingsReply: 'வணக்கம்! 👋 இன்று உங்களுக்கு என்ன பொருட்கள் அல்லது ஒப்பந்தங்களைக் கண்டறிய உதவ வேண்டும்?',
  },
};

// Common greeting keywords to bypass social media search
const GREETINGS = ['hi', 'hello', 'hey', 'hiii', 'hallo', 'hola', 'හලෝ', 'හායි'];

function App() {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([]); // Chat history
  const [language, setLanguage] = useState('en');
  const [showLanguageMenu, setShowLanguageMenu] = useState(false);

  const t = translations[language];

  const handleSearch = async (e) => {
    e.preventDefault();
    const trimmedQuery = query.trim();
    if (!trimmedQuery) return;

    // 1. Add User Message
    const userMessage = trimmedQuery;
    setMessages((prev) => [...prev, { sender: 'user', text: userMessage, results: [] }]);
    setQuery('');

    // 2. Check if the message is just a Greeting (Hi/Hello etc.)
    const cleanQuery = trimmedQuery.toLowerCase().replace(/[^\w\s]/gi, '');
    if (GREETINGS.includes(cleanQuery)) {
      // Direct instant chat reply without scraping social media
      setMessages((prev) => [
        ...prev,
        {
          sender: 'ai',
          text: t.greetingsReply,
          results: [],
        },
      ]);
      return;
    }

    // 3. If it's an actual product search query -> Call Backend
    setLoading(true);

    try {
      const res = await fetch('http://127.0.0.1:8000/api/search', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ query: userMessage }),
      });

      if (!res.ok) {
        throw new Error('Server response was not ok');
      }

      const data = await res.json();

      setMessages((prev) => [
        ...prev,
        {
          sender: 'ai',
          text: data.ai_summary || data.message || "මෙන්න ඔබේ සෙවුමට ගැළපෙන ප්‍රතිඵල:",
          results: data.results || [],
        },
      ]);
    } catch (err) {
      console.error(err);
      const errorMsg = "Couldn't reach the search agent. Is the backend running?";
      setMessages((prev) => [...prev, { sender: 'ai', text: errorMsg, results: [], isError: true }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>

      {/* Header */}
      <header style={styles.navbar}>
        <div style={styles.navBrand}>DEAL AGENT</div>
        <div style={styles.navIcons}>
          <div style={{ position: 'relative' }}>
            <span
              style={styles.navIcon}
              onClick={() => setShowLanguageMenu(!showLanguageMenu)}
              role="button"
              tabIndex={0}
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

      {/* Main Container */}
      <div style={styles.card}>
        {messages.length === 0 ? (
          // Welcome Screen
          <>
            <div style={styles.welcomeContainer}>
              <h1 style={styles.welcomeTitle}>{t.title}</h1>
              <p style={styles.welcomeSubtitle}>{t.subtitle}</p>
            </div>

            <div style={styles.actionButtonsRow}>
              <button style={styles.actionBtn} onClick={() => setQuery('Budget bags under 2000')}>
                {t.budget}
              </button>
              <button style={styles.actionBtn} onClick={() => setQuery('Electronics deals today')}>
                {t.electronics}
              </button>
              <button style={styles.actionBtn} onClick={() => setQuery('Fashion trends Sri Lanka')}>
                {t.fashion}
              </button>
              <button style={styles.actionBtn} onClick={() => setQuery('Best deals nearby')}>
                {t.surprise}
              </button>
            </div>
          </>
        ) : (
          // Chat View
          <div style={styles.chatHistoryContainer}>
            {messages.map((msg, idx) => (
              <div key={idx}>
                {/* User Message */}
                {msg.sender === 'user' && (
                  <div style={styles.messageBubbleWrapper}>
                    <div style={styles.userBubble}>
                      <p style={styles.bubbleText}>{msg.text}</p>
                    </div>
                  </div>
                )}

                {/* AI Message & Cards */}
                {msg.sender === 'ai' && (
                  <div style={{ display: 'flex', flexDirection: 'column', marginBottom: '16px' }}>
                    <div style={{ ...styles.aiBubble, ...(msg.isError ? styles.errorBubble : {}) }}>
                      <p style={styles.bubbleText}>{msg.text}</p>
                    </div>

                    {/* Products Grid (Only rendered if items exist) */}
                    {msg.results && msg.results.length > 0 && (
                      <div style={styles.aiResultsGrid}>
                        {msg.results.map((item, itemIdx) => (
                          <div key={item.id || itemIdx} style={styles.resultCard}>
                            <div style={styles.resultImageContainer}>
                              {item.mediaUrl ? (
                                item.mediaType === 'video' ? (
                                  <video
                                    src={item.mediaUrl}
                                    style={styles.resultImage}
                                    controls
                                    controlsList="nodownload"
                                  />
                                ) : (
                                  <img
                                    src={item.mediaUrl}
                                    alt={item.title || 'Product'}
                                    referrerPolicy="no-referrer"
                                    style={styles.resultImage}
                                    onError={(e) => {
                                      e.target.style.display = 'none';
                                      if (e.target.nextSibling) {
                                        e.target.nextSibling.style.display = 'flex';
                                      }
                                    }}
                                  />
                                )
                              ) : null}

                              <div
                                style={{
                                  ...styles.noImagePlaceholder,
                                  display: !item.mediaUrl ? 'flex' : 'none',
                                }}
                              >
                                <span style={{ fontSize: '20px' }}>📷</span>
                                <span style={{ fontSize: '10px', color: '#8b9bb4', marginTop: '4px' }}>No Image</span>
                              </div>
                            </div>

                            <div style={{ padding: '8px' }}>
                              <div style={styles.resultBadge}>{item.platform || 'Social Search'}</div>
                              <h4 style={styles.resultTitle}>{item.title}</h4>
                              <p style={styles.resultPrice}>
                                {item.price ? `Rs. ${item.price.toLocaleString()}` : t.priceOnRequest}
                              </p>
                              {item.rating && <p style={styles.resultRating}>⭐ {item.rating}/5.0</p>}
                              {item.post_url && (
                                <a
                                  href={item.post_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  style={styles.resultLink}
                                >
                                  {t.viewPost}
                                </a>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}

            {/* Loading Indicator */}
            {loading && (
              <div style={styles.messageBubbleWrapper}>
                <div style={{ ...styles.aiBubble, display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={styles.spinner}></div>
                  <p style={styles.bubbleText}>{t.searching}</p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Input Form */}
        <form onSubmit={handleSearch} style={styles.searchForm}>
          <div style={styles.messageBar}>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.placeholder}
              style={styles.input}
              disabled={loading}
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

// Styles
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
    boxSizing: 'border-box',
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
    borderLeft: isActive ? '3px solid #d4af37' : '3px solid transparent',
  }),
  card: {
    backgroundColor: 'rgba(20, 25, 45, 0.9)',
    backdropFilter: 'blur(20px)',
    borderRadius: '24px',
    width: '100%',
    maxWidth: '800px',
    padding: '30px',
    boxShadow: '0 12px 48px rgba(0, 0, 0, 0.4)',
    display: 'flex',
    flexDirection: 'column',
    height: '85vh',
    boxSizing: 'border-box',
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
    fontSize: '26px',
    fontWeight: '600',
    background: 'linear-gradient(135deg, #e0e7ff 0%, #d4af37 100%)',
    backgroundClip: 'text',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    margin: 0,
  },
  welcomeSubtitle: {
    fontSize: '14px',
    color: '#b0b8d0',
    margin: 0,
  },
  spinner: {
    width: '18px',
    height: '18px',
    border: '2px solid rgba(212, 175, 55, 0.2)',
    borderTop: '2px solid #d4af37',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
  },
  actionButtonsRow: {
    display: 'flex',
    gap: '10px',
    justifyContent: 'center',
    flexWrap: 'wrap',
    marginBottom: '10px',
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
  },
  input: {
    flex: 1,
    border: 'none',
    fontSize: '14px',
    outline: 'none',
    color: '#e0e7ff',
    backgroundColor: 'transparent',
  },
  sendButton: {
    border: 'none',
    background: 'linear-gradient(135deg, #d4af37 0%, #f4d03f 100%)',
    color: '#0a0e1a',
    padding: '8px 14px',
    borderRadius: '999px',
    fontSize: '16px',
    fontWeight: 'bold',
    cursor: 'pointer',
  },
  chatHistoryContainer: {
    flex: 1,
    overflowY: 'auto',
    paddingRight: '4px',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    marginBottom: '10px',
  },
  messageBubbleWrapper: {
    display: 'flex',
  },
  userBubble: {
    marginLeft: 'auto',
    backgroundColor: 'rgba(212, 175, 55, 0.2)',
    border: '1px solid rgba(212, 175, 55, 0.4)',
    borderRadius: '14px',
    padding: '10px 14px',
    maxWidth: '70%',
  },
  aiBubble: {
    marginRight: 'auto',
    backgroundColor: 'rgba(20, 25, 45, 0.8)',
    border: '1px solid rgba(212, 175, 55, 0.2)',
    borderRadius: '14px',
    padding: '10px 14px',
    maxWidth: '85%',
  },
  errorBubble: {
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    border: '1px solid rgba(239, 68, 68, 0.3)',
  },
  bubbleText: {
    margin: '0',
    color: '#e0e7ff',
    fontSize: '13px',
    lineHeight: '1.4',
  },
  aiResultsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
    gap: '10px',
    marginTop: '10px',
    width: '100%',
  },
  resultCard: {
    backgroundColor: 'rgba(35, 42, 65, 0.7)',
    border: '1px solid rgba(212, 175, 55, 0.15)',
    borderRadius: '10px',
    overflow: 'hidden',
    fontSize: '11px',
  },
  resultImageContainer: {
    width: '100%',
    height: '110px',
    backgroundColor: 'rgba(10, 14, 26, 0.6)',
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  resultImage: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  noImagePlaceholder: {
    width: '100%',
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
  },
  resultBadge: {
    fontSize: '9px',
    fontWeight: '600',
    color: '#d4af37',
    marginBottom: '2px',
    textTransform: 'uppercase',
  },
  resultTitle: {
    fontSize: '12px',
    color: '#e0e7ff',
    margin: '2px 0',
    fontWeight: '600',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  resultPrice: {
    fontSize: '11px',
    fontWeight: '700',
    color: '#d4af37',
    margin: '2px 0',
  },
  resultRating: {
    fontSize: '10px',
    color: '#60a5fa',
    margin: '2px 0',
  },
  resultLink: {
    display: 'inline-block',
    fontSize: '10px',
    color: '#d4af37',
    textDecoration: 'none',
    marginTop: '4px',
    fontWeight: '600',
    padding: '3px 6px',
    backgroundColor: 'rgba(212, 175, 55, 0.1)',
    borderRadius: '4px',
    border: '1px solid rgba(212, 175, 55, 0.3)',
  },
};

export default App;