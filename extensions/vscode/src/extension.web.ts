/**
 * Hebrew Python Lens — Web Extension Entry Point
 * For VS Code for the Web (vscode.dev, github.dev, Codespaces)
 * 
 * This entry point avoids Node.js-specific APIs (fs, path) and
 * uses only Web Worker-safe imports from @hebrew-python-lens/core.
 */
import * as vscode from 'vscode'
import { HebrewDictionary, PythonASTParser, DebouncedTranslator } from '@hebrew-python-lens/core'

let enabled = true
let debouncedTranslator: DebouncedTranslator
let parser: PythonASTParser
let dictionary: HebrewDictionary

let englishHidingDecoration: vscode.TextEditorDecorationType
let hebrewShowingDecoration: vscode.TextEditorDecorationType
let suppressingChangeCount = 0
let inlayHintDisposable: vscode.Disposable | undefined

export function activate(context: vscode.ExtensionContext) {
  const workspaceRoot = vscode.workspace.workspaceFolders?.[0]?.uri?.path ?? undefined

  // ── Initialize core (works without Node.js) ──
  dictionary = new HebrewDictionary(workspaceRoot)
  parser = new PythonASTParser(dictionary)
  debouncedTranslator = new DebouncedTranslator(parser, 300)

  // ── Decorations ──
  englishHidingDecoration = vscode.window.createTextEditorDecorationType({
    textDecoration: 'none; display: none;',
  })
  hebrewShowingDecoration = vscode.window.createTextEditorDecorationType({
    after: { contentText: '', color: '#4fc3f7', fontWeight: 'bold' },
    rangeBehavior: vscode.DecorationRangeBehavior.ClosedClosed,
  })
  context.subscriptions.push(englishHidingDecoration, hebrewShowingDecoration)

  // ── Commands ──
  context.subscriptions.push(
    vscode.commands.registerCommand('hebrewPythonLens.toggle', () => {
      enabled = !enabled
      vscode.window.showInformationMessage(`Hebrew Python Lens is now ${enabled ? 'on' : 'off'}`)
      const e = vscode.window.activeTextEditor
      if (e) { if (enabled) updateDecorations(e); else clearDecorations(e) }
    }),
    vscode.commands.registerCommand('hebrewPythonLens.translateToHebrew', () => {
      const e = vscode.window.activeTextEditor
      if (!e || e.document.languageId !== 'python') return vscode.window.showWarningMessage('Python files only')
      vscode.workspace.openTextDocument({ language: 'python', content: parser.translateCodeToHebrew(e.document.getText()) })
        .then(d => vscode.window.showTextDocument(d))
    }),
    vscode.commands.registerCommand('hebrewPythonLens.translateToEnglish', () => {
      const e = vscode.window.activeTextEditor
      if (!e || e.document.languageId !== 'python') return vscode.window.showWarningMessage('Python files only')
      vscode.workspace.openTextDocument({ language: 'python', content: parser.translateCodeToEnglish(e.document.getText()) })
        .then(d => vscode.window.showTextDocument(d))
    }),
  )

  // ── Event listeners ──
  context.subscriptions.push(
    vscode.workspace.onDidChangeTextDocument(event => {
      if (!enabled || event.document.languageId !== 'python' || suppressingChangeCount > 0) return
      const editor = vscode.window.activeTextEditor
      if (!editor || editor.document !== event.document) return
      for (const change of event.contentChanges) {
        const inserted = change.text
        if (![' ', ':', '\n', '(', ')', '[', ']', '{', '}', ',', ';', '.'].includes(inserted) || change.rangeLength > 0) {
          debouncedTranslator.translate(event.document.getText())
          continue
        }
        const line = event.document.lineAt(change.range.start.line)
        const cursorPos = change.range.start.character
        const wordMatch = line.text.substring(0, cursorPos).match(/(\S+)$/)
        if (!wordMatch) { debouncedTranslator.translate(event.document.getText()); continue }
        const hebrewWord = wordMatch[1]
        const wordStart = cursorPos - hebrewWord.length
        const englishWord = dictionary.translateToEnglish(hebrewWord)
        if (!englishWord) { debouncedTranslator.translate(event.document.getText()); continue }
        suppressingChangeCount++
        editor.edit(eb => eb.replace(new vscode.Range(change.range.start.line, wordStart, change.range.start.line, cursorPos), englishWord + inserted),
          { undoStopBefore: false, undoStopAfter: true })
          .then(() => { suppressingChangeCount = Math.max(0, suppressingChangeCount - 1); updateDecorations(editor) },
            () => { suppressingChangeCount = Math.max(0, suppressingChangeCount - 1) })
        setTimeout(() => { suppressingChangeCount = 0 }, 200)
      }
    }),
    vscode.window.onDidChangeActiveTextEditor(e => { if (e && enabled && e.document.languageId === 'python') updateDecorations(e) }),
    vscode.workspace.onDidSaveTextDocument(d => { if (enabled && d.languageId === 'python') { const e = vscode.window.activeTextEditor; if (e && e.document === d) updateDecorations(e) } }),
  )

  // ── InlayHint Provider ──
  inlayHintDisposable = vscode.languages.registerInlayHintsProvider('python', {
    provideInlayHints(document) {
      if (!enabled || document.languageId !== 'python') return []
      const hints: vscode.InlayHint[] = []
      for (const token of parser.parse(document.getText())) {
        if (!token.hebrewTranslation || token.type === 'string' || token.type === 'comment') continue
        const hint = new vscode.InlayHint(new vscode.Position(token.startLine, token.endColumn), ` ← ${token.hebrewTranslation}`, undefined as any)
        hint.paddingLeft = false
        hint.paddingRight = true
        hint.tooltip = new vscode.MarkdownString(`**HebrewLens**  \nOriginal: \`${token.text}\`  \nHebrew: \`${token.hebrewTranslation}\``)
        hints.push(hint)
      }
      return hints
    },
  })
  context.subscriptions.push(inlayHintDisposable)

  // ── Hover Provider ──
  context.subscriptions.push(
    vscode.languages.registerHoverProvider('python', {
      provideHover(document, position) {
        if (!enabled) return
        const wordRange = document.getWordRangeAtPosition(position)
        if (!wordRange) return
        const word = document.getText(wordRange)
        const eng = dictionary.translateToEnglish(word)
        if (eng) return new vscode.Hover(new vscode.MarkdownString(`**${word}** → \`${eng}\``), wordRange)
        const heb = dictionary.translateToHebrew(word)
        if (heb) return new vscode.Hover(new vscode.MarkdownString(`**${word}** ← \`${heb}\``), wordRange)
      },
    }),
  )

  // ── Initial render ──
  debouncedTranslator.setCallback(() => {
    const e = vscode.window.activeTextEditor
    if (e && e.document.languageId === 'python') updateDecorations(e)
  })
  if (vscode.window.activeTextEditor) updateDecorations(vscode.window.activeTextEditor)

  console.log('[HebrewLens Web] Activated ✓')
}

function updateDecorations(editor: vscode.TextEditor) {
  if (!enabled) return
  const tokens = parser.parse(editor.document.getText())
  const englishRanges: vscode.Range[] = []
  const hebrewDecos: vscode.DecorationOptions[] = []
  for (const token of tokens) {
    if (!token.hebrewTranslation || token.type === 'string' || token.type === 'comment') continue
    const range = new vscode.Range(token.startLine, token.startColumn, token.endLine, token.endColumn)
    englishRanges.push(range)
    hebrewDecos.push({ range, renderOptions: { after: { contentText: token.hebrewTranslation, color: '#4fc3f7', fontWeight: 'bold' } } })
  }
  editor.setDecorations(englishHidingDecoration, englishRanges)
  editor.setDecorations(hebrewShowingDecoration, hebrewDecos)
}

function clearDecorations(editor: vscode.TextEditor) {
  editor.setDecorations(englishHidingDecoration, [])
  editor.setDecorations(hebrewShowingDecoration, [])
}

export function deactivate() {
  if (vscode.window.activeTextEditor) clearDecorations(vscode.window.activeTextEditor)
  englishHidingDecoration?.dispose()
  hebrewShowingDecoration?.dispose()
  debouncedTranslator?.cancel()
}
