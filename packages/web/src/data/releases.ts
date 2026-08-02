import { PUBLISHER, REPO, EXTENSION_ID, MARKETPLACE_URL, NPM_PACKAGE_URL } from '../config'

export interface Release {
  version: string
  date: string
  status: 'completed' | 'in-progress' | 'pending' | 'deprecated'
  label: string
  changelog: string[]
  downloads: {
    vsix?: string
    vsixPreRelease?: string
    npm?: string
    jetbrains?: string
    neovim?: string
  }
}

export interface BadgeInfo {
  name: string
  url: string
  imgUrl: string
  alt: string
}

export const BADGES: BadgeInfo[] = [
  {
    name: 'VS Code Marketplace',
    url: MARKETPLACE_URL,
    imgUrl: `https://img.shields.io/visual-studio-marketplace/v/${EXTENSION_ID}?color=4fc3f7&label=VS%20Code&logo=visualstudiocode&logoColor=white`,
    alt: 'VS Code Marketplace Version',
  },
  {
    name: 'Open VSX Registry',
    url: `https://open-vsx.org/extension/${PUBLISHER}/hebrew-python-lens-vscode`,
    imgUrl: `https://img.shields.io/open-vsx/v/${PUBLISHER}/hebrew-python-lens-vscode?color=7c4dff&label=Open%20VSX&logo=data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxNiIgaGVpZ2h0PSIxNiIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJ3aGl0ZSI+PHBhdGggZD0iTTIxLjE0IDE4LjU5TDE2LjQ2IDIwdi0xMy42bDUuMzItMy4yM2MuNDUtLjI3IDEuMDcuMDcgMS4wNy42djE0LjQ2YzAgLjUzLS4yOCAxLjAyLS43MSAxLjI3ek0xNC42IDIwbC01LjItMS41OVY0LjU0bDUuMi0yLjA2VjIwem0tNy4wNi0xLjU5TDIuMTQgMTguNTljLS40My0uMjUtLjcxLS43NC0uNzEtMS4yN1YyLjg2YzAtLjUzLjYyLS44NyAxLjA3LS42bDUuMzIgMy4yM3YxMy42eiIvPjwvc3ZnPg==`,
    alt: 'Open VSX Version',
  },
  {
    name: 'npm',
    url: NPM_PACKAGE_URL,
    imgUrl: `https://img.shields.io/npm/v/@hebrew-python-lens/core?color=cbf36b&label=npm&logo=npm&logoColor=white`,
    alt: 'npm Version',
  },
  {
    name: 'GitHub Releases',
    url: `${REPO}/releases`,
    imgUrl: `https://img.shields.io/github/v/release/${REPO.replace('https://github.com/', '')}?color=69f0ae&label=GitHub&logo=github&logoColor=white`,
    alt: 'GitHub Release',
  },
  {
    name: 'VS Code Marketplace Downloads',
    url: MARKETPLACE_URL,
    imgUrl: `https://img.shields.io/visual-studio-marketplace/d/${EXTENSION_ID}?color=ffd740&label=Downloads&logo=visualstudiocode&logoColor=white`,
    alt: 'VS Code Marketplace Downloads',
  },
]

export const RELEASES: Release[] = [
  {
    version: '1.1.0',
    date: '2026-Q3 (מתוכנן)',
    status: 'pending',
    label: 'תכונות חדשות • Python 3.12+ • שיפור ביצועים',
    changelog: [
      'תמיכה במילות מפתח חדשות מ-Python 3.12+',
      'שיפור ביצועים של מנגנון התרגום',
      'תמיכה בסביבות פיתוח נוספות (Vim, Emacs)',
      'ממשק גרפי לניהול המילון',
    ],
    downloads: {},
  },
  {
    version: '1.0.0',
    date: '2026-07-30',
    status: 'completed',
    label: '🎉 שחרור ראשון רשמי',
    changelog: [
      'ספריית ליבה עם מילון מלא של מילות מפתח ב-Python',
      'AST Parser לזיהוי מדויק של מילות מפתח לעומת מחרוזות והערות',
      'מנגנון תרגום בזמן אמת עם debouncing',
      'הרחבה מלאה ל-VS Code עם InlayHint, HoverProvider, Web Extension',
      'פלאגין מלא ל-JetBrains (PyCharm, IntelliJ IDEA) עם InlayModel',
      'פלאגין מלא ל-Neovim עם extmarks ו-virtual text',
      'Web Platform: Vite + React + Monaco Editor + PWA',
      'ניהול גרסאות עם monorepo, pnpm workspaces, Turborepo',
      'CI/CD אוטומטי עם GitHub Actions, Changesets, Canary Releases',
      'סביבת Staging: Vercel Previews, GitHub Environments, Smoke Tests',
      'תיעוד מלא בעברית',
      'מילון: 39 מילות מפתח, 43 פונקציות מובנות, 24 אופרטורים, 200+ מודולים',
      'תמיכה ב-VS Code 1.85+, JetBrains 2023.3+, Neovim 0.8+',
    ],
    downloads: {
      vsix: `${REPO}/releases/download/v1.0.0/hebrew-python-lens-vscode-1.0.0.vsix`,
      npm: 'https://www.npmjs.com/package/@hebrew-python-lens/core/v/1.0.0',
    },
  },
  {
    version: '0.1.0',
    date: '2026-07-15',
    status: 'deprecated',
    label: '💾 גרסת הדגמה ראשונית',
    changelog: [
      'גרסת הדגמה ראשונית (Proof of Concept)',
      'מילון בסיסי של מילות מפתח',
      'הוכחת התכלית של המושג',
    ],
    downloads: {},
  },
]

export const PIPELINE_STAGES = [
  {
    id: 'pending',
    label: '📋 מתוכנן',
    version: 'v1.1.0',
    desc: 'תכונות חדשות בתכנון',
    color: '#ffd740',
  },
  {
    id: 'canary',
    label: '🚧 Canary',
    version: 'v1.0.0-canary',
    desc: 'בניית לילה לבדיקות',
    color: '#7c4dff',
  },
  {
    id: 'staging',
    label: '🧪 Staging',
    version: 'Vercel Preview',
    desc: 'נבדק אוטומטית',
    color: '#4fc3f7',
  },
  {
    id: 'stable',
    label: '✅ Stable',
    version: 'v1.0.0',
    desc: 'מוכן להפצה',
    color: '#69f0ae',
  },
]
