import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './monaco' // bundle monaco locally (no CDN) + expose window.monaco for E2E

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)

// Register service worker for PWA offline support (production only)
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    // Use BASE_URL (./) so the SW path stays relative — works on Vercel
    // root and GitHub Pages project subpaths alike.
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).then(
      () => console.log('[HPL PWA] Service Worker registered'),
      (err) => console.warn('[HPL PWA] SW registration failed:', err),
    )
  })
}
