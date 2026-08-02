import React, { useEffect, useRef } from 'react'
import { HashRouter, Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom'
import Hero from './components/Hero'
import Features from './components/Features'
import EditorPanel from './components/EditorPanel'
import ReleasesDashboard from './components/ReleasesDashboard'
import { REPO, MARKETPLACE_URL, OPENVSX_URL, VSCODE_DEV_URL } from './config'
import './styles/main.css'

/**
 * Scroll to an on-page section.
 * With HashRouter the URL hash is reserved for routing, so plain
 * `href="#features"` anchors would be treated as unknown routes and
 * render a blank page. These links must scroll via JS instead.
 */
function scrollToSection(sectionId: string) {
  document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' })
}

function SectionLink({ id, children }: { id: string; children: React.ReactNode }) {
  const navigate = useNavigate()
  const location = useLocation()
  const pendingScroll = useRef<string | null>(null)

  // If a section was requested while on /releases, wait until the home page
  // has actually mounted before scrolling (deterministic vs. a fixed timeout).
  useEffect(() => {
    if (location.pathname === '/' && pendingScroll.current) {
      const sectionId = pendingScroll.current
      pendingScroll.current = null
      requestAnimationFrame(() => scrollToSection(sectionId))
    }
  }, [location.pathname])

  return (
    <a
      href={`#${id}`}
      onClick={(e) => {
        e.preventDefault()
        if (location.pathname !== '/') {
          // Sections only exist on the home page — navigate there first
          pendingScroll.current = id
          navigate('/')
        } else {
          scrollToSection(id)
        }
      }}
    >
      {children}
    </a>
  )
}

function HomePage() {
  return (
    <>
      <Hero />
      <Features />
      <EditorPanel />
    </>
  )
}

function NavBar() {
  return (
    <nav className="navbar">
      <div className="nav-inner">
        <Link to="/" className="nav-logo">
          <span>🐍</span> Hebrew Python Lens
        </Link>
        <div className="nav-links">
          <Link to="/releases" className="nav-link-releases">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V5h14v14zm-4-4h-4v-2h4v-2h-4V9h4V7H9v10h6v-2z"/>
            </svg>
            <span>גרסאות</span>
          </Link>
          <SectionLink id="features">תכונות</SectionLink>
          <SectionLink id="demo">נסה עכשיו</SectionLink>
          <a href={REPO} target="_blank" rel="noopener noreferrer" className="nav-github">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/>
            </svg>
            <span>GitHub</span>
          </a>
        </div>
      </div>
    </nav>
  )
}

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <span className="footer-logo">🐍 Hebrew Python Lens</span>
          <p>שכבת תצוגה דו-כיוונית בעברית לכתיבת קוד Python</p>
        </div>
        <div className="footer-links">
          <div className="footer-col">
            <h4>מוצר</h4>
            <SectionLink id="features">תכונות</SectionLink>
            <SectionLink id="demo">הדגמה</SectionLink>
            <Link to="/releases">גרסאות</Link>
            <a href={REPO}>GitHub</a>
          </div>
          <div className="footer-col">
            <h4>תיעוד</h4>
            <a href={`${REPO}/blob/main/README.md`}>README</a>
            <a href={`${REPO}/blob/main/CONTRIBUTING.md`}>תרומה</a>
            <a href={`${REPO}/blob/main/LICENSE`}>רישיון</a>
            <a href={`${REPO}/blob/main/CHANGELOG.md`}>Changelog</a>
          </div>
          <div className="footer-col">
            <h4>הרחבות</h4>
            <a href={MARKETPLACE_URL} target="_blank" rel="noopener noreferrer">VS Code Marketplace</a>
            <a href={OPENVSX_URL} target="_blank" rel="noopener noreferrer">Open VSX</a>
            <a href={VSCODE_DEV_URL} target="_blank" rel="noopener noreferrer">VS Code.dev</a>
            <a href={`${REPO}/tree/main/extensions/jetbrains`} target="_blank" rel="noopener noreferrer">JetBrains</a>
            <a href={`${REPO}/tree/main/extensions/neovim`} target="_blank" rel="noopener noreferrer">Neovim</a>
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <p>© 2026 Hebrew Python Lens. נבנה באהבה ☕ לקהילת Python דוברי העברית.</p>
      </div>
    </footer>
  )
}

export default function App() {
  return (
    <HashRouter>
      <div className="app">
        <NavBar />
        <main>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/releases" element={<ReleasesDashboard />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </HashRouter>
  )
}
