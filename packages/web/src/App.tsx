import React from 'react'
import Hero from './components/Hero'
import Features from './components/Features'
import EditorPanel from './components/EditorPanel'
import './styles/main.css'

export default function App() {
  return (
    <div className="app">
      <nav className="navbar">
        <div className="nav-inner">
          <a href="#" className="nav-logo">
            <span>🐍</span> Hebrew Python Lens
          </a>
          <div className="nav-links">
            <a href="#features">תכונות</a>
            <a href="#demo">נסה עכשיו</a>
            <a href="https://github.com/yourusername/hebrew-python-lens" target="_blank" rel="noopener noreferrer" className="nav-github">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/>
              </svg>
              <span>GitHub</span>
            </a>
          </div>
        </div>
      </nav>

      <main>
        <Hero />
        <Features />
        <EditorPanel />
      </main>

      <footer className="footer">
        <div className="footer-inner">
          <div className="footer-brand">
            <span className="footer-logo">🐍 Hebrew Python Lens</span>
            <p>שכבת תצוגה דו-כיוונית בעברית לכתיבת קוד Python</p>
          </div>
          <div className="footer-links">
            <div className="footer-col">
              <h4>מוצר</h4>
              <a href="#features">תכונות</a>
              <a href="#demo">הדגמה</a>
              <a href="https://github.com/yourusername/hebrew-python-lens">GitHub</a>
            </div>
            <div className="footer-col">
              <h4>תיעוד</h4>
              <a href="https://github.com/yourusername/hebrew-python-lens/blob/main/README.md">README</a>
              <a href="https://github.com/yourusername/hebrew-python-lens/blob/main/CONTRIBUTING.md">תרומה</a>
              <a href="https://github.com/yourusername/hebrew-python-lens/blob/main/LICENSE">רישיון</a>
            </div>
            <div className="footer-col">
              <h4>הרחבות</h4>
              <a href="https://marketplace.visualstudio.com/items?itemName=your-publisher-name.hebrew-python-lens-vscode" target="_blank" rel="noopener noreferrer">VS Code Marketplace</a>
              <a href="https://open-vsx.org/extension/your-publisher-name/hebrew-python-lens-vscode" target="_blank" rel="noopener noreferrer">Open VSX</a>
              <a href="https://vscode.dev/redirect?url=vscode:extension/your-publisher-name.hebrew-python-lens-vscode" target="_blank" rel="noopener noreferrer">VS Code.dev</a>
              <a href="#">JetBrains</a>
              <a href="#">Neovim</a>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <p>© 2026 Hebrew Python Lens. נבנה באהבה ☕ לקהילת Python דוברי העברית.</p>
        </div>
      </footer>
    </div>
  )
}
