import React from 'react'
import { Link } from 'react-router-dom'
import { REPO } from '../config'
import { BADGES, RELEASES, PIPELINE_STAGES } from '../data/releases'

const statusIcon: Record<string, string> = {
  completed: '✅',
  'in-progress': '🚧',
  pending: '📋',
  deprecated: '💾',
}

const statusLabel: Record<string, string> = {
  completed: 'יציב',
  'in-progress': 'בפיתוח',
  pending: 'מתוכנן',
  deprecated: 'לא פעיל',
}

export default function ReleasesDashboard() {
  return (
    <section className="releases-page">
      <div className="releases-bg" />

      <div className="releases-hero">
        <div className="releases-hero-content">
          <div className="releases-badge">🔄 Hebrew Python Lens</div>
          <h1 className="releases-title">Release Dashboard</h1>
          <p className="releases-subtitle">
            לוח מחוונים לגרסאות, סטטוס הפצה והיסטוריית שחרורים
          </p>
        </div>
      </div>

      {/* ── Pipeline Status ── */}
      <div className="releases-section">
        <h2 className="releases-section-title">
          <span className="releases-section-icon">🔮</span>
          סטטוס הפצה
        </h2>
        <p className="releases-section-desc">מצב נוכחי של צינור ההפצה</p>

        <div className="pipeline-grid">
          {PIPELINE_STAGES.map((stage) => (
            <div key={stage.id} className="pipeline-card" style={{ '--pipeline-color': stage.color } as React.CSSProperties}>
              <div className="pipeline-card-header">
                <span className="pipeline-status-dot" />
                <span className="pipeline-label">{stage.label}</span>
              </div>
              <div className="pipeline-version">{stage.version}</div>
              <div className="pipeline-desc">{stage.desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Badges ── */}
      <div className="releases-section">
        <h2 className="releases-section-title">
          <span className="releases-section-icon">🏅</span>
          סטטוס הרחבות
        </h2>
        <p className="releases-section-desc">גרסאות נוכחיות בכל הפלטפורמות</p>

        <div className="badges-grid">
          {BADGES.map((badge) => (
            <a
              key={badge.name}
              href={badge.url}
              target="_blank"
              rel="noopener noreferrer"
              className="badge-card"
            >
              <img
                src={badge.imgUrl}
                alt={badge.alt}
                className="badge-img"
                loading="lazy"
              />
              <span className="badge-name">{badge.name}</span>
              <span className="badge-arrow">↗</span>
            </a>
          ))}
        </div>
      </div>

      {/* ── Version History ── */}
      <div className="releases-section">
        <h2 className="releases-section-title">
          <span className="releases-section-icon">📜</span>
          היסטוריית גרסאות
        </h2>
        <p className="releases-section-desc">כל השחרורים, מהחדש לישן</p>

        <div className="releases-timeline">
          {RELEASES.map((release, idx) => (
            <div
              key={release.version}
              className={`release-card release-${release.status}`}
              style={{ '--delay': `${idx * 0.1}s` } as React.CSSProperties}
            >
              <div className="release-card-left">
                <div className="release-version-badge">
                  <span className="release-icon">{statusIcon[release.status]}</span>
                  <span className="release-version">v{release.version}</span>
                </div>
                <div className="release-meta">
                  <span className="release-date">{release.date}</span>
                  <span className={`release-status-badge status-${release.status}`}>
                    {statusLabel[release.status]}
                  </span>
                </div>
              </div>

              <div className="release-card-right">
                <p className="release-label">{release.label}</p>
                <ul className="release-changelog">
                  {release.changelog.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>

                {Object.keys(release.downloads).length > 0 && (
                  <div className="release-downloads">
                    {release.downloads.vsix && (
                      <a href={release.downloads.vsix} className="dl-btn" target="_blank" rel="noopener noreferrer">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/></svg>
                        VSIX
                      </a>
                    )}
                    {release.downloads.npm && (
                      <a href={release.downloads.npm} className="dl-btn" target="_blank" rel="noopener noreferrer">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M21.14 18.59L16.46 20v-13.6l5.32-3.23c.45-.27 1.07.07 1.07.6v14.46c0 .53-.28 1.02-.71 1.27zM14.6 20l-5.2-1.59V4.54l5.2-2.06V20zm-7.06-1.59L2.14 18.59c-.43-.25-.71-.74-.71-1.27V2.86c0-.53.62-.87 1.07-.6l5.32 3.23v13.6z"/></svg>
                        npm
                      </a>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Footer Info ── */}
      <div className="releases-footer">
        <p>
          🐍 Hebrew Python Lens — שכבת תצוגה דו-כיוונית בעברית לכתיבת קוד Python
        </p>
        <p>
          <Link to="/">חזרה לדף הבית</Link>
          <span className="releases-footer-sep">·</span>
          <a href={REPO} target="_blank" rel="noopener noreferrer">GitHub</a>
        </p>
      </div>
    </section>
  )
}
