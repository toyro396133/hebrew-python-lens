# Testing Hebrew Python Lens on VS Code for the Web

This document describes how to test the extension on **vscode.dev**, **github.dev**, and **GitHub Codespaces** — the web-based versions of VS Code.

## Prerequisites

- The extension must be compiled for web: `npm run compile:web` (produces `out/extension.web.js`)
- VS Code extension `package.json` must have:
  - `"browser": "./out/extension.web.js"` ✅
  - `"capabilities": { "virtualWorkspaces": { "supported": true } }` ✅

## Method 1: Install from Marketplace (easiest)

1. Open [vscode.dev](https://vscode.dev)
2. Open any Python file (or create one with `test.py`)
3. Open the Extensions panel (`Ctrl+Shift+X`)
4. Search for "Hebrew Python Lens"
5. Click **Install**
6. Reload the window when prompted
7. Start typing Hebrew keywords in the Python file

## Method 2: Sideload (for testing development builds)

> **Note**: VS Code for the Web does NOT support `--extensionDevelopmentPath`.
> For development testing, you must publish to the Marketplace or use the
> Extension Bisect / Local Web Extension approach.

### Using local web extension server (advanced)

1. Build the extension:
   ```bash
   cd extensions/vscode
   pnpm install
   pnpm compile:web
   ```

2. The extension must be packaged and hosted. For development:
   ```bash
   npx @vscode/vsce package --out test.vsix
   ```

3. Open [vscode.dev](https://vscode.dev)
4. Go to Extensions panel → `...` (more actions) → **Install from VSIX...**
5. Select the `.vsix` file

## What to Test

### ✅ Core Functionality

| Test | Expected Result | Status |
|------|----------------|--------|
| Open a `.py` file | Extension activates | ⬜ |
| Type `אם ` (if + space) | Changes to `if ` in document | ⬜ |
| Type `הדפס(`  | Changes to `print(` | ⬜ |
| Type `עבור ` | Changes to `for ` | ⬜ |
| Type `טווח(` | Changes to `range(` | ⬜ |
| Hover over `if` | Shows `אם` in tooltip | ⬜ |
| InlayHint near `if` | Shows `← אם` annotation | ⬜ |
| Toggle command | Disables/enables decorations | ⬜ |

### ✅ Web-Specific Tests

| Test | Expected Result | Status |
|------|----------------|--------|
| No Node.js errors | Console has zero errors | ⬜ |
| `tryRequireFs()` returns `null` | No crash from missing `fs` | ⬜ |
| `.hebrewlensrc` not required | Extension works without config file | ⬜ |
| Commands appear in palette | All 3 commands visible | ⬜ |

### ✅ Edge Cases

| Test | Expected Result | Status |
|------|----------------|--------|
| Non-Python file | No decorations, no crash | ⬜ |
| String content preserved | Keywords inside strings not affected | ⬜ |
| Comment content preserved | Keywords after `#` not affected | ⬜ |
| Undo after replacement | `Ctrl+Z` restores Hebrew text | ⬜ |
| Module calls (`os.listdir`) | `os` recognized, `listdir` partially translated | ⬜ |

## Known Limitations on Web

- **File system access**: The `.hebrewlensrc` config file cannot be loaded from disk
  on vscode.dev (no `fs` module). The extension falls back to the built-in dictionary.
- **Python runtime**: The web extension does NOT include a Python interpreter.
  Syntax highlighting and IntelliSense are provided by VS Code's built-in Python support.
- **Performance**: Very large files (>10K lines) may have slower decoration refresh
  compared to the desktop version.

## Debugging

If the extension doesn't activate:

1. Open the Developer Tools: `Help → Toggle Developer Tools`
2. Check the Console tab for any errors from `[HebrewLens]`
3. Verify the extension is installed: Extensions panel → search "Hebrew Python Lens"
4. Check that `package.json` has `"browser": "./out/extension.web.js"`

---

When all tests pass, update the status table above and report results
to the project maintainers.
