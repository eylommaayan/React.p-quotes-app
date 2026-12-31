import { useEffect, useState } from 'react'

const API_URL = 'https://echoes.soferity.com/api/quotes/random?lang=he'
const FALLBACK_QUOTES = [
  { text: 'גם הדרך הארוכה ביותר מתחילה בצעד אחד.', author: 'פתגם עברי' },
  { text: 'מעט אור דוחה הרבה מן החושך.', author: 'פתגם עברי' },
  { text: 'אין דבר העומד בפני הרצון.', author: 'פתגם עברי' },
]

const ReactLogo = ({ className }) => (
  <svg className={className} viewBox="0 0 100 100" fill="none" aria-hidden="true">
    <g stroke="currentColor" strokeWidth="4">
      <ellipse cx="50" cy="50" rx="44" ry="17" />
      <ellipse cx="50" cy="50" rx="44" ry="17" transform="rotate(60 50 50)" />
      <ellipse cx="50" cy="50" rx="44" ry="17" transform="rotate(120 50 50)" />
    </g>
    <circle cx="50" cy="50" r="6" fill="currentColor" />
  </svg>
)

const QuotesApp = () => {
  const [quote, setQuote] = useState(null)
  const [favorites, setFavorites] = useState([])
  const [showFavorites, setShowFavorites] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [fallbackIndex, setFallbackIndex] = useState(0)

  const fetchNewQuote = async () => {
    setLoading(true)
    setError('')

    try {
      const response = await fetch(API_URL)
      if (!response.ok) throw new Error(`שגיאת שרת (${response.status})`)

      const data = await response.json()
      const text = data.quote ?? data.content
      const author = data.author
      if (!text || !/\p{Script=Hebrew}/u.test(text)) {
        throw new Error('השרת לא החזיר משפט בעברית')
      }

      setQuote({ text, author: author || 'מחבר לא ידוע' })
    } catch {
      const nextIndex = (fallbackIndex + 1) % FALLBACK_QUOTES.length
      setFallbackIndex(nextIndex)
      setQuote(FALLBACK_QUOTES[nextIndex])
      setError('לא הצלחנו להתחבר לשרת. מוצג משפט שמור; אפשר לנסות שוב.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchNewQuote()
  }, [])

  const addToFavorites = () => {
    if (quote && !favorites.some((fav) => fav.text === quote.text && fav.author === quote.author)) {
      setFavorites((current) => [...current, quote])
    }
  }

  const openFavorites = () => setShowFavorites(true)
  const closeFavorites = () => setShowFavorites(false)
  const removeFavorite = (indexToRemove) => {
    setFavorites((current) => current.filter((_, index) => index !== indexToRemove))
  }

  return (
    <main className="container" dir="rtl">
      <div className="background-react-icons" aria-hidden="true">
        <ReactLogo className="react-mark react-mark-one" />
        <ReactLogo className="react-mark react-mark-two" />
        <ReactLogo className="react-mark react-mark-three" />
      </div>
      <section className="quotes-app" aria-label="משפטי השראה">
        <h1 className="app-heading">מילה טובה</h1>
        <button
          className="icon-button favorite-toggle"
          type="button"
          aria-label="הצגת המועדפים"
          onClick={openFavorites}
        >
          <i className="bx bxs-heart fav-icon" aria-hidden="true"></i>
        </button>
        <p className="icon-help"><code>{'onClick={openFavorites}'}</code> מציג את המועדפים</p>
        <div className="quote" aria-live="polite">
          <i className="bx bxs-quote-alt-right left-quote" aria-hidden="true"></i>
          <p className="quote-text">{loading ? 'טוען משפט...' : quote?.text}</p>
          {quote && <p className="quote-author">— {quote.author}</p>}
          <i className="bx bxs-quote-alt-left right-quote" aria-hidden="true"></i>
        </div>
        <div className="circles" aria-hidden="true">
          <div className="circle-1"></div>
          <div className="circle-2"></div>
          <div className="circle-3"></div>
          <div className="circle-4"></div>
        </div>
        <div className="buttons">
          <div className="button-with-explanation">
            <button className="btn btn-new" type="button" onClick={fetchNewQuote} disabled={loading}>
              {loading ? 'טוען...' : 'משפט חדש'}
            </button>
            <p><code>{'onClick={fetchNewQuote}'}</code> מבקש משפט חדש מהשרת</p>
          </div>
          <div className="button-with-explanation">
            <button className="btn btn-fav" type="button" onClick={addToFavorites} disabled={!quote}>
              הוספה למועדפים
            </button>
            <p><code>{'onClick={addToFavorites}'}</code> שומר את המשפט במערך</p>
          </div>
        </div>
        {error && <p className="status-message" role="status">{error}</p>}
        {showFavorites && (
          <section className="favorites" aria-label="המשפטים המועדפים">
            <div className="close-control">
              <button className="btn-close" type="button" aria-label="סגירה" onClick={closeFavorites}>
                <i className="bx bx-x" aria-hidden="true"></i>
              </button>
              <span><code>{'onClick={closeFavorites}'}</code> סוגר את החלונית</span>
            </div>
            <h2>המשפטים שאהבתי</h2>
            {favorites.length === 0 && <p className="empty-favorites">עדיין לא שמרת משפטים.</p>}
            {favorites.map((favQuote, index) => (
              <article className="fav-quote" key={`${favQuote.text}-${index}`}>
                <button
                  className="fav-quote-delete"
                  type="button"
                  aria-label="הסרת משפט מהמועדפים"
                  onClick={() => removeFavorite(index)}
                >
                  <i className="bx bx-x-circle" aria-hidden="true"></i>
                </button>
                <span className="delete-help"><code>removeFavorite</code> מסיר מהרשימה</span>
                <div className="fav-quote-content">
                  <div className="fav-quote-text">{favQuote.text}</div>
                  <div className="fav-quote-author">— {favQuote.author}</div>
                </div>
              </article>
            ))}
          </section>
        )}
      </section>
      <aside className="learning-board" aria-labelledby="learning-title">
        <h2 id="learning-title">מה לומדים כאן ב־React?</h2>
        <div className="learning-grid">
          <article>
            <code>useState</code>
            <p>שומר מידע שמשתנה במסך: המשפט, המועדפים, מצב הטעינה והחלונית.</p>
          </article>
          <article>
            <code>useEffect</code>
            <p>מריץ טעינה ראשונית של משפט כשהרכיב מופיע.</p>
          </article>
          <article>
            <code>fetch + async/await</code>
            <p>מבקש נתונים מהשרת ומחכה לתשובה לפני עדכון המסך.</p>
          </article>
          <article>
            <code>onClick</code>
            <p>מחבר לחיצה לפונקציה. ההסבר של כל כפתור מופיע לידו.</p>
          </article>
          <article>
            <code>map + filter</code>
            <p>מציג את רשימת המועדפים ומסיר ממנה פריט שנבחר.</p>
          </article>
          <article>
            <code>תצוגה לפי מצב</code>
            <p>React מציג טעינה, הודעת שגיאה או חלונית לפי ערכי state.</p>
          </article>
        </div>
      </aside>
    </main>
  )
}

export default QuotesApp
