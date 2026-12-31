# מילה טובה — מדריך React ו־CSS

## תיאור הפרויקט

אפליקציית React שמציגה משפטי השראה בעברית מתוך שרת.
אפשר לשמור משפטים במועדפים, לפתוח את הרשימה ולהסיר ממנה משפטים.
הפרויקט מדגים רכיבי React, ניהול state, בקשות API, אירועי לחיצה ועיצוב רספונסיבי.
<img width="1825" height="857" alt="image" src="https://github.com/user-attachments/assets/1201052b-93c5-4ea6-997d-b56e5f4677f7" />

## התקנה והפעלה

```bash
pnpm install
pnpm dev
```

פקודת `pnpm install` מתקינה את הספריות שמוגדרות בפרויקט. פקודת `pnpm dev` מפעילה את שרת הפיתוח של Vite ומציגה כתובת מקומית לפתיחת האפליקציה בדפדפן. אם PowerShell חוסם את הפקודה `pnpm`, אפשר להריץ `pnpm.cmd install` ו־`pnpm.cmd dev`.

## מבנה הפרויקט

- `src/main.jsx` יוצר את שורש React ומציג בתוכו את `App`.
- `src/App.jsx` מרכיב את אפליקציית הציטוטים ומייבא את קובץ העיצוב שלה.
- `src/Components/QuotesApp.jsx` מכיל את הממשק, מצב האפליקציה והפעולות.
- `src/Components/QuotesApp.css` מכיל את עיצוב הכרטיס, הכפתורים, הלוח הלימודי והאנימציות.
- `src/index.css` מכיל עיצוב כללי לכל הדף.
- `index.html` מגדיר את שפת הדף לעברית ואת כיוון הכתיבה מימין לשמאל.

## 1. רכיב React ו־JSX

רכיב הוא פונקציית JavaScript שמחזירה ממשק. בפרויקט, `QuotesApp` הוא רכיב שמחזיר JSX — תחביר דמוי HTML שאפשר לשלב בו ערכי JavaScript בתוך סוגריים מסולסלים.

```jsx
const QuotesApp = () => {
  return (
    <main dir="rtl">
      <h1>מילה טובה</h1>
      <p>משפט השראה יופיע כאן</p>
    </main>
  )
}
```

ב־JSX משתמשים ב־`className` במקום `class`, כי `class` היא מילה שמורה ב־JavaScript. מאפיין `dir="rtl"` קובע כיוון כתיבה מימין לשמאל. כדי להציג ערך מתוך JavaScript, למשל `quote.text`, כותבים `{quote.text}` בתוך ה־JSX.

## 2. שמירת מידע עם `useState`

`useState` שומר מידע שהרכיב צריך לזכור. כשקוראים לפונקציית העדכון, React מצייר מחדש את החלקים במסך שתלויים במידע שהשתנה.

```jsx
const [quote, setQuote] = useState(null)
const [favorites, setFavorites] = useState([])
const [showFavorites, setShowFavorites] = useState(false)
const [loading, setLoading] = useState(true)
const [error, setError] = useState('')
```

בכל שורה, המשתנה הראשון הוא הערך הנוכחי והמשתנה השני הוא פונקציה לעדכון שלו. לדוגמה, `setShowFavorites(true)` פותח את חלונית המועדפים. `quote` מתחיל ב־`null` כי עדיין לא נטען משפט; `favorites` מתחיל כמערך ריק; `loading` מתחיל כ־`true` בזמן הבקשה הראשונית.

כשמעדכנים מערך, יוצרים מערך חדש במקום לשנות את הקיים ישירות. כך React יכול לזהות את העדכון:

```jsx
setFavorites((current) => [...current, quote])
```

התחביר עם `current` מבסס את השינוי על הערך העדכני ביותר של המועדפים.

## 3. טעינת משפט מהשרת

הפונקציה `fetchNewQuote` מבקשת משפט אקראי בעברית מ־Echoes API. הפרמטר `lang=he` מבקש מהשרת תוכן בעברית.

```jsx
const API_URL = 'https://echoes.soferity.com/api/quotes/random?lang=he'

const response = await fetch(API_URL)
if (!response.ok) throw new Error(`שגיאת שרת (${response.status})`)

const data = await response.json()
const text = data.quote ?? data.content
```

`fetch` שולח בקשת רשת. `await` ממתין לתוצאה בלי לעצור את כל הדפדפן. `response.ok` בודק שהשרת החזיר תשובה מוצלחת, ו־`response.json()` מפענח את גוף התשובה כנתוני JSON. האופרטור `??` בוחר `data.quote`, ואם הערך חסר — מנסה את `data.content`.

אחרי שמתקבל משפט תקין, `setQuote({ text, author })` מעדכן את המצב, ו־React מציג את המשפט והמחבר החדשים. הקוד בודק גם שהטקסט כולל אותיות עבריות כדי לא להציג בטעות משפט בשפה אחרת.

הבקשה נמצאת בתוך `try/catch/finally`: אם יש בעיית רשת או תשובת שרת לא תקינה, `catch` מציג משפט שמור מתוך `FALLBACK_QUOTES` והודעה בעברית. `finally` מכבה את מצב הטעינה בכל מקרה.

## 4. טעינה ראשונית עם `useEffect`

```jsx
useEffect(() => {
  fetchNewQuote()
}, [])
```

`useEffect` מריץ פעולה צדדית אחרי הצגת הרכיב. המערך הריק `[]` אומר שהאפקט מיועד לריצה בעת ההצגה הראשונית. כאן הוא מפעיל טעינת משפט בלי שהמשתמש יצטרך ללחוץ על הכפתור.

## 5. מה מפעיל כל כפתור

אירוע `onClick` מחבר לחיצה לפונקציה. למשל:

```jsx
<button onClick={fetchNewQuote}>משפט חדש</button>
```

- **משפט חדש** — `onClick={fetchNewQuote}` מבקש משפט מהשרת ומעדכן את `quote`.
- **הוספה למועדפים** — `onClick={addToFavorites}` בודק שהמשפט עוד לא שמור, ואז מוסיף אותו למערך `favorites`.
- **לב המועדפים** — `onClick={openFavorites}` מעדכן את `showFavorites` ל־`true` ומציג את החלונית.
- **סגירת החלונית** — `onClick={closeFavorites}` מעדכן את `showFavorites` ל־`false`.
- **הסרת משפט** — `onClick={() => removeFavorite(index)}` מעביר לפונקציה את מיקום המשפט. `filter` יוצר מערך חדש בלי המשפט שנבחר.

הסוגריים `() =>` יוצרים פונקציה שרצה רק בזמן הלחיצה. אם היינו כותבים `onClick={removeFavorite(index)}`, הפונקציה הייתה מופעלת מיד בזמן ציור המסך.

## 6. הצגה מותנית ורשימות

הביטוי הבא מציג הודעת טעינה רק בזמן שהבקשה עדיין מתבצעת:

```jsx
{loading ? 'טוען משפט...' : quote?.text}
```

זהו תנאי מקוצר: אם `loading` נכון, מוצג הטקסט הראשון; אחרת מוצג המשפט. הסימן `?.` ניגש ל־`text` רק אם `quote` קיים.

חלונית המועדפים מוצגת רק כאשר `showFavorites` נכון:

```jsx
{showFavorites && <section className="favorites">...</section>}
```

האופרטור `&&` מציג את האלמנט רק אם התנאי שלפניו נכון. להצגת כל המשפטים במערך משתמשים ב־`map`:

```jsx
{favorites.map((favQuote, index) => (
  <article key={`${favQuote.text}-${index}`}>
    {favQuote.text}
  </article>
))}
```

`map` עובר על כל הפריטים ומייצר עבור כל אחד אלמנט JSX. המאפיין `key` נותן ל־React מזהה לכל פריט ברשימה כדי לעדכן אותה בצורה מסודרת.

## 7. איך CSS ממקם את התוכן

`.container` הוא העוטף של כל המסך. הוא משתמש ב־Flexbox כדי לסדר את כרטיס הציטוט ואת לוח הלימוד בעמודה, למרכז אותם ולהשאיר רווח ביניהם.

`.quotes-app` מוגדר כ־`position: relative`. לכן אלמנטים פנימיים שמוגדרים `position: absolute`, כגון הציטוט והכפתורים, ממוקמים ביחס לכרטיס ולא ביחס לכל הדף. הציטוט נמצא באמצע בעזרת:

```css
.quote {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
}
```

`top: 50%` ו־`left: 50%` מביאים את נקודת הפינה של האלמנט למרכז הכרטיס. `translate(-50%, -50%)` מזיז אותו בחזרה בחצי מהרוחב והגובה שלו, ולכן המרכז של הציטוט עצמו נמצא באמצע הכרטיס.

## 8. `clamp()`, `cqi` ו־Viewport

בפרויקט, גודל הטקסט של הציטוט מוגדר כך:

```css
.quotes-app {
  container-type: inline-size;
}

.quote-text {
  font-size: clamp(1.8rem, 3.5cqi, 2.8rem);
}
```

`clamp(מינימום, ערך מועדף, מקסימום)` שומר על הגודל בטווח. כאן גודל הטקסט לא ירד מתחת ל־`1.8rem` ולא יעלה מעל `2.8rem`. בין הגבולות, הערך המועדף הוא `3.5cqi`.

`cqi` הוא אחוז מרוחב אזור התוכן של מיכל ה־container query הקרוב. בגלל `container-type: inline-size` על `.quotes-app`, גודל הטקסט מגיב לרוחב כרטיס הציטוט. לעומת זאת, `vw` מחושב לפי רוחב חלון הדפדפן כולו. `rem` מבוסס על גודל הגופן של אלמנט השורש (`html`).

`clamp()` לא מונע מכל מצב צפיפות או גלישה, אבל הוא נותן גבולות ברורים לגודל הטקסט ומאפשר לו להתאים את עצמו בהדרגה.

## 9. עיצוב רספונסיבי

Media queries משנות את העיצוב לפי רוחב חלון הדפדפן:

```css
@media (max-width: 850px) {
  .learning-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 550px) {
  .learning-grid {
    grid-template-columns: 1fr;
  }
}
```

במסך בינוני כרטיסי ההסבר מוצגים בשתי עמודות; במסך צר הם עוברים לעמודה אחת. באותו אופן, כרטיס הציטוט והכפתורים משנים את המידות והסידור שלהם כדי להתאים לנייד.

## 10. אנימציות הרקע

סמלי React הם רכיבי SVG שמצוירים ב־`QuotesApp.jsx`. מחלקות CSS מפעילות עליהם סיבוב:

```css
@keyframes react-spin {
  to { transform: rotate(360deg); }
}
```

הרקע הצהוב מסתובב בעזרת `conic-gradient` ו־`@keyframes background-rotate`. משך אנימציה גדול, למשל `48s`, יוצר תנועה איטית. כלל `prefers-reduced-motion` מפחית את האנימציות עבור משתמשים שהגדירו במערכת העדפה להפחתת תנועה.

## מושגים מרכזיים בפרויקט

| מושג | שימוש בפרויקט |
| --- | --- |
| רכיב React | `QuotesApp` מחזיר את ממשק האפליקציה |
| JSX | מתאר את הכותרת, המשפט, הכפתורים והרשימות |
| `useState` | שומר משפט, מועדפים, טעינה ושגיאה |
| `useEffect` | טוען משפט כשהרכיב מוצג לראשונה |
| `fetch` | מבקש משפט מהשרת |
| `onClick` | מפעיל פעולות בלחיצה על כפתורים |
| תנאי ב־JSX | מציג טעינה, שגיאה וחלונית לפי המצב |
| `map` ו־`filter` | מציג ומעדכן את רשימת המועדפים |
| Flexbox ו־Grid | מסדרים רכיבים וכרטיסי לימוד |
| `clamp()` ו־`cqi` | מתאימים את גודל הטקסט לרוחב הכרטיס |
| Media queries | משנים את הפריסה במסכים צרים |
