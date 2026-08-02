import React from 'react'
import { MARKETPLACE_URL, OPENVSX_URL, VSCODE_DEV_URL } from '../config'

export default function Hero() {
  return (
    <section className="hero">
      <div className="hero-bg" />
      <div className="hero-content">
        <div className="hero-badge">
          <span>🐍</span> גרסה 1.0.0
          <span className="hero-badge-dot">·</span>
          <span>עובד על VS Code, Web, JetBrains, Neovim</span>
        </div>

        <h1 className="hero-title">
          <span className="hero-emoji">🐍</span>
          Hebrew Python Lens
        </h1>

        <p className="hero-subtitle">
          כתוב Python <strong>בעברית</strong> · שמור ב<strong>אנגלית</strong>
        </p>

        <p className="hero-desc">
          שכבת תצוגה דו-כיוונית לכל IDE. הקוד נשמר כתקן בינלאומי — 
          העיניים רואות עברית. <strong>שני העולמות</strong>.
        </p>

        <div className="hero-actions">
          <a
            href="#demo"
            className="btn btn-primary"
            onClick={(e) => {
              // HashRouter owns the URL hash — scroll via JS instead of a hash anchor
              e.preventDefault()
              document.getElementById('demo')?.scrollIntoView({ behavior: 'smooth' })
            }}
          >
            <span>🚀</span> נסה עכשיו
          </a>
          <a href={VSCODE_DEV_URL}
             target="_blank"
             rel="noopener noreferrer"
             className="btn btn-vscode">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M23.15 2.587L18.21.21a1.494 1.494 0 0 0-1.705.29L8.955 7.79 4.774 4.357a1.04 1.04 0 0 0-1.268.027L.84 6.684a.99.99 0 0 0-.013 1.508L4.61 11.96.827 16.808a.99.99 0 0 0 .013 1.508l2.666 2.3a1.04 1.04 0 0 0 1.268.028l4.181-3.433 7.55 6.29a1.494 1.494 0 0 0 1.704.29l4.942-2.377A1.5 1.5 0 0 0 24 20.068V3.932a1.5 1.5 0 0 0-.85-1.345zm-5.47 14.97L11.25 12l6.43-5.557v11.114z"/>
            </svg>
            <span>נסה ב-VS Code.dev</span>
          </a>
        </div>

        <div className="hero-badges-row">
          <a href={MARKETPLACE_URL}
             target="_blank"
             rel="noopener noreferrer"
             className="marketplace-badge">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <path d="M23.15 2.587L18.21.21a1.494 1.494 0 0 0-1.705.29L8.955 7.79 4.774 4.357a1.04 1.04 0 0 0-1.268.027L.84 6.684a.99.99 0 0 0-.013 1.508L4.61 11.96.827 16.808a.99.99 0 0 0 .013 1.508l2.666 2.3a1.04 1.04 0 0 0 1.268.028l4.181-3.433 7.55 6.29a1.494 1.494 0 0 0 1.704.29l4.942-2.377A1.5 1.5 0 0 0 24 20.068V3.932a1.5 1.5 0 0 0-.85-1.345zm-5.47 14.97L11.25 12l6.43-5.557v11.114z"/>
            </svg>
            <span>Install from Marketplace</span>
          </a>
          <span className="badges-separator">|</span>
          <a href={OPENVSX_URL}
             target="_blank"
             rel="noopener noreferrer"
             className="marketplace-badge">
            <span>Open VSX</span>
          </a>
          <span className="badges-separator">|</span>
          <span className="badge-compatible" title="עובד גם על vscode.dev, github.dev, Codespaces">
            <span>🌐</span> Works on vscode.dev
          </span>
        </div>

        <div className="hero-examples">
          <div className="example-card">
            <code><span className="heb">הדפס</span>("שלום עולם")</code>
            <span className="example-arrow">←</span>
            <code>print("שלום עולם")</code>
          </div>
          <div className="example-card">
            <code><span className="heb">עבור</span> i <span className="heb">ב</span> <span className="heb">טווח</span>(10):</code>
            <span className="example-arrow">←</span>
            <code>for i in range(10):</code>
          </div>
        </div>
      </div>
    </section>
  )
}
