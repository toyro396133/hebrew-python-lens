# Hebrew Python Lens 🇮🇱🐍

**שכבת תצוגה דו-כיוונית בעברית לכתיבת קוד Python**

A bi-directional virtual display layer for Python that lets Hebrew-speaking developers read and write Python code in Hebrew — while keeping the actual code on disk as 100% standard, clean English Python.

## How It Works

```
┌─────────────────────────────────────────────────────────────────┐
│                         THE DREAM                               │
│                                                                 │
│  On Screen (IDE):         On Disk / Git:                        │
│  ┌──────────────────┐    ┌──────────────────┐                   │
│  │ הדפס("שלום עולם") │    │ print("שלום עולם")│                  │
│  │ עבור i בטווח(10): │    │ for i in range(10):│                 │
│  │     אם i > 5:     │    │     if i > 5:     │                   │
│  │         שבור      │    │         break      │                   │
│  └──────────────────┘    └──────────────────┘                   │
│                                                                 │
│  ✅ Hebrew visuals       ✅ Standard Python on disk             │
│  ✅ Git-friendly         ✅ Team-friendly                       │
│  ✅ No compatibility issues                                      │
└─────────────────────────────────────────────────────────────────┘
```

## Architecture

```
hebrew-python-lens/
├── packages/
│   └── core/                    # Core library (dictionary + AST parser)
│       ├── src/
│       │   ├── dictionary.ts     # Hebrew↔English mapping + config loading
│       │   ├── ast_parser.ts     # Python AST parser with string/comment exclusion
│       │   ├── debounced_translator.ts  # Real-time debounced translation
│       │   ├── hebrew_map.json   # Translation dictionary (37 keywords, 56 builtins, 28 operators)
│       │   ├── types.ts          # TypeScript interfaces
│       │   └── __tests__/        # 46 unit & integration tests
│       └── dist/                 # Compiled output
├── extensions/
│   ├── vscode/                   # VS Code extension
│   │   └── src/extension.ts      # Live typing substitution + decorations
│   ├── jetbrains/                # JetBrains plugin (Kotlin)
│   │   └── src/main/kotlin/...   # Inlay hints + editor listener
│   └── neovim/                   # Neovim plugin (Lua)
│       └── plugin/hebrew_python_lens.lua  # Extmarks + virtual text
├── .github/workflows/
│   ├── ci.yml                    # CI: build, test, validate on push/PR
│   └── release.yml               # CD: publish to npm, VS Code, JetBrains
├── scripts/
│   └── validate_dictionary.js    # Dictionary integrity checker
├── .hebrewlensrc.example         # Project-level configuration template
├── CHANGELOG.md
├── CONTRIBUTING.md
└── README.md
```

## Quick Start

### Prerequisites
- Node.js 18+
- pnpm 8+

### Install & Build
```bash
pnpm install
pnpm build
node scripts/validate_dictionary.js
pnpm test
```

### VS Code Extension
```bash
cd extensions/vscode
code .                          # Open in VS Code
# Press F5 to run in Extension Development Host
# Open a .py file and start typing Hebrew keywords!
```

## Features

### 🔄 Live Typing Substitution
Type a Hebrew keyword followed by a delimiter (space, colon, newline, parenthesis) — the extension automatically:
1. Replaces the Hebrew word with its English equivalent in the file
2. Overlays the Hebrew text back on screen via `TextEditorDecorationType`

### 🔍 Smart String/Comment Exclusion
The AST parser correctly excludes keywords inside:
- Single-quoted strings (`'...'`)
- Double-quoted strings (`"..."`)
- Triple-quoted docstrings (`"""..."""`, `'''...'''`)
- Comments (`# ...`)
- Multi-line strings (proper cross-line tracking)

### ⚙️ Project-Level Configuration
Create a `.hebrewlensrc` or `hebrewlens.json` in your project root:
```json
{
  "customTranslations": {
    "python_keywords": {
      "print": "הדפס_למסך"
    }
  },
  "ignoredKeywords": ["yield", "lambda"]
}
```

### 🎯 Commands
| Command | Description |
|---------|-------------|
| `hebrewPythonLens.toggle` | Toggle virtual display on/off |
| `hebrewPythonLens.translateToHebrew` | Create new buffer with Hebrew display |
| `hebrewPythonLens.translateToEnglish` | Revert Hebrew display back to English |

## Translation Dictionary

| Category | Count | Examples |
|----------|-------|---------|
| Python Keywords | 37 | `if→אם`, `for→עבור`, `class→מחלקה`, `return→החזר` |
| Built-in Functions | 56 | `print→הדפס`, `len→אורך`, `range→טווח`, `int→מספר_שלם` |
| Operators | 28 | `==→שווה_ל`, `>=→גדול_או_שווה_ל`, `+=→פלוס_שווה` |

## Supported IDEs

- **VS Code** — `extensions/vscode/` (fully implemented with live typing substitution)
- **JetBrains** (PyCharm, IDEA) — `extensions/jetbrains/` (Kotlin plugin with InlayHints)
- **Neovim** — `extensions/neovim/` (Lua plugin with extmarks & virtual text)

## Testing

```bash
# All tests
pnpm test

# Core library only
pnpm --filter @hebrew-python-lens/core test

# With coverage
pnpm --filter @hebrew-python-lens/core test -- --coverage
```

46 tests covering:
- Dictionary translation (Hebrew↔English, 15 tests)
- AST parser (string/comment exclusion, docstrings, edge cases, 19 tests)
- Debounced translation (callback timing, cancellation, 7 tests)
- Integration (end-to-end flow, 5 tests)

## CI/CD

- **CI** (.github/workflows/ci.yml): Validates dictionary, builds, and tests on every push/PR
- **Release** (.github/workflows/release.yml): Automated publishing to npm, VS Code Marketplace, and JetBrains Marketplace on version tags

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for detailed instructions.

## License

MIT

---

Made with ❤️ for the Hebrew-speaking Python community
