/**
 * Hebrew Python Lens — site-wide configuration (single source of truth)
 *
 * Before deploying to the VS Code Marketplace / Open VSX / GitHub Pages,
 * replace these placeholders with the real publisher name and repository:
 *
 *   PUBLISHER: the publisher id used on marketplace.visualstudio.com and open-vsx.org
 *   REPO:      the GitHub repository URL (owner/repo)
 *
 * Every badge, marketplace link and download URL in the web app is derived
 * from these two values, so there is exactly one place to edit.
 */

export const PUBLISHER = "hebrewpythonlens";
export const REPO = "https://github.com/toyro396133/hebrew-python-lens";

export const EXTENSION_ID = `${PUBLISHER}.hebrew-python-lens-vscode`;

export const MARKETPLACE_URL = `https://marketplace.visualstudio.com/items?itemName=${EXTENSION_ID}`;
export const OPENVSX_URL = `https://open-vsx.org/extension/${PUBLISHER}/hebrew-python-lens-vscode`;
export const VSCODE_DEV_URL = `https://vscode.dev/redirect?url=vscode:extension/${EXTENSION_ID}`;

export const NPM_PACKAGE_URL =
  "https://www.npmjs.com/package/@hebrew-python-lens/core";
