/**
 * Hebrew Python Lens — Monaco bundling
 *
 * By default @monaco-editor/react fetches monaco-editor from the jsDelivr CDN
 * at runtime. That makes the editor unavailable offline (breaking the PWA
 * claim) and makes both the site and the E2E suite depend on external network.
 *
 * Here we wire the loader to the locally-installed `monaco-editor` package and
 * register the Vite `?worker` import so the editor ships in the bundle.
 *
 * We import the slim `editor.api` surface + only the Python basic-language
 * contribution (the app is Python-only), instead of `import * as monaco` which
 * would pull in every language and feature (~865KB gzip vs a fraction of that).
 */
import { loader } from '@monaco-editor/react'
import * as monaco from 'monaco-editor/esm/vs/editor/editor.api'
import 'monaco-editor/esm/vs/basic-languages/python/python.contribution'

import EditorWorker from 'monaco-editor/esm/vs/editor/editor.worker?worker'

// The app is Python-only. Python's basic-language grammar has no dedicated
// worker, so every language label falls through to the generic editor worker.
// (Bundling the JSON/CSS/HTML/TS language workers here would add ~6.5MB of
// unused chunks to the build.)
self.MonacoEnvironment = {
  getWorker() {
    return new EditorWorker()
  },
}

// Use the local package instead of the CDN.
loader.config({ monaco })

// Expose the instance on window so Playwright helpers (e2e/helpers.ts) can
// drive the editor model directly. Also mirrors what the CDN loader used to do.
;(window as unknown as { monaco: typeof monaco }).monaco = monaco
