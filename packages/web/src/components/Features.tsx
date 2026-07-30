import React from 'react'

const features = [
  {
    icon: '🔄',
    title: 'החלפה חיה תוך כדי הקלדה',
    desc: 'הקלד מילת מפתח בעברית, רווח/נקודתיים → מוחלפת אוטומטית לאנגלית בקובץ הפיזי, מוצגת בעברית על המסך.',
  },
  {
    icon: '🔍',
    title: 'זיהוי חכם של מחרוזות והערות',
    desc: 'מילים בתוך מרכאות, דוקסטרינגס או הערות לא מתורגמות. רק הקוד עצמו משתנה.',
  },
  {
    icon: '📦',
    title: 'תרגום 200+ מודולים',
    desc: 'os→מערכת_הפעלה, json→ג\'ייסון, datetime→תאריך_שעה. גם שמות פונקציות מורכבים מפורקים ומתורגמים.',
  },
  {
    icon: '🎨',
    title: 'עובד ב-3 IDEs',
    desc: 'VS Code, JetBrains (PyCharm), Neovim — אותה חוויית משתמש, אותו מילון.',
  },
  {
    icon: '⚙️',
    title: 'תצורה מותאמת אישית',
    desc: 'צור קובץ .hebrewlensrc בפרויקט שלך עם תרגומים מותאמים, מילים מוחרגות ועוד.',
  },
  {
    icon: '🔐',
    title: 'תואם Git וצוות',
    desc: 'הקוד על הדיסק הוא Python תקני לחלוטין. הקובץ נראה כמו כל קוד Python שכותבים באנגלית — הצוות לא צריך לדעת עברית.',
  },
]

export default function Features() {
  return (
    <section id="features" className="features">
      <h2 className="section-title">✨ כל התכונות</h2>
      <p className="section-subtitle">כל מה שצריך כדי לכתוב Python בעברית, בלי להתפשר</p>
      <div className="features-grid">
        {features.map((f, i) => (
          <div key={i} className="feature-card">
            <div className="feature-icon">{f.icon}</div>
            <h3>{f.title}</h3>
            <p>{f.desc}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
