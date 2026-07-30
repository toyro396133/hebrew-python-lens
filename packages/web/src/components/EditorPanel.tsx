import React, { useCallback, useState, useRef } from 'react'
import Editor from '@monaco-editor/react'
import { translator } from '../lib/translator'

interface EditorPanelProps {
  height?: string
}

const DEFAULT_CODE = `# Hebrew Python Lens — נסה עכשיו!
# הקלד מילות מפתח בעברית ותראה את התרגום

# מילות מפתח:
אם True:
    הדפס("שלום עולם")

עבור i בטווח(5):
    אם i % 2 == 0:
        המשך
    הדפס(i)

# פונקציות מובנות:
רשימה_חדשה = רשימה(טווח(10))
אורך_רשימה = אורך(רשימה_חדשה)
הדפס("אורך הרשימה:", אורך_רשימה)

# מודולים (ניסוי - תרגום צד ויזואלי):
# os.listdir(".") → מערכת_הפעלה.רשום_תיקיות(".")
# json.dumps(data) → ג'ייסון.מחרוזת(נתונים)
`

const ENGLISH_CODE = `# Hebrew Python Lens — try it now!
# Type Hebrew keywords and see them work

# Keywords:
if True:
    print("Hello World")

for i in range(5):
    if i % 2 == 0:
        continue
    print(i)

# Built-in functions:
new_list = list(range(10))
list_length = len(new_list)
print("List length:", list_length)

# Module calls:
os.listdir(".")
json.dumps(data)
`

export default function EditorPanel({ height = '500px' }: EditorPanelProps) {
  const [hebrewCode, setHebrewCode] = useState(DEFAULT_CODE)
  const [englishCode, setEnglishCode] = useState(ENGLISH_CODE)
  const [activeTab, setActiveTab] = useState<'hebrew' | 'english'>('hebrew')
  const isUpdating = useRef(false)

  const handleHebrewChange = useCallback((value: string | undefined) => {
    if (!value || isUpdating.current) return
    isUpdating.current = true
    setHebrewCode(value)
    const english = translator.translateToEnglish(value)
    setEnglishCode(english)
    setTimeout(() => { isUpdating.current = false }, 0)
  }, [])

  const handleEnglishChange = useCallback((value: string | undefined) => {
    if (!value || isUpdating.current) return
    isUpdating.current = true
    setEnglishCode(value)
    const result = translator.translateCode(value)
    setHebrewCode(result.hebrew)
    setTimeout(() => { isUpdating.current = false }, 0)
  }, [])

  const resetExample = useCallback(() => {
    isUpdating.current = true
    setHebrewCode(DEFAULT_CODE)
    setEnglishCode(ENGLISH_CODE)
    setTimeout(() => { isUpdating.current = false }, 0)
  }, [])

  return (
    <section id="demo" className="demo-section">
      <h2 className="section-title">🎮 נסה עכשיו</h2>
      <p className="section-subtitle">הקלד בעברית או באנגלית — צפה בתרגום בזמן אמת</p>

      <div className="demo-controls">
        <div className="demo-tabs">
          <button
            className={`tab-btn ${activeTab === 'hebrew' ? 'active' : ''}`}
            onClick={() => setActiveTab('hebrew')}
          >
            <span>🇮🇱</span> עברית
          </button>
          <button
            className={`tab-btn ${activeTab === 'english' ? 'active' : ''}`}
            onClick={() => setActiveTab('english')}
          >
            <span>🇺🇸</span> English
          </button>
        </div>
        <div className="demo-mode-selector">
          <button className="mode-btn" onClick={resetExample} title="אפס לדוגמה">
            🔄 אפס
          </button>
          <span className="mode-label">
            {activeTab === 'hebrew' ? 'כתוב בעברית → רואה אנגלית' : 'כתוב באנגלית → רואה עברית'}
          </span>
        </div>
      </div>

      <div className="editor-container">
        {activeTab === 'hebrew' ? (
          <Editor
            height={height}
            defaultLanguage="python"
            theme="vs-dark"
            value={hebrewCode}
            onChange={handleHebrewChange}
            options={{
              fontSize: 15,
              fontFamily: "'JetBrains Mono', 'Rubik', monospace",
              minimap: { enabled: false },
              lineNumbers: 'on',
              scrollBeyondLastLine: false,
              padding: { top: 16 },
              renderWhitespace: 'selection',
              bracketPairColorization: { enabled: true },
            }}
          />
        ) : (
          <Editor
            height={height}
            defaultLanguage="python"
            theme="vs-dark"
            value={englishCode}
            onChange={handleEnglishChange}
            options={{
              fontSize: 15,
              fontFamily: "'JetBrains Mono', 'Rubik', monospace",
              minimap: { enabled: false },
              lineNumbers: 'on',
              scrollBeyondLastLine: false,
              padding: { top: 16 },
              renderWhitespace: 'selection',
              bracketPairColorization: { enabled: true },
            }}
          />
        )}
      </div>

      <div className="demo-info">
        <p>
          <strong>הקלד בעברית</strong> ← הקוד מתורגם אוטומטית לאנגלית.
          עבור לכרטיסייה English כדי לראות מה נשמר בדיסק.
        </p>
      </div>
    </section>
  )
}
