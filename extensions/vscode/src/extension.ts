import * as vscode from 'vscode'
import { HebrewDictionary, PythonASTParser, DebouncedTranslator, type TokenInfo } from '@hebrew-python-lens/core'

let enabled: boolean = true
let debouncedTranslator: DebouncedTranslator
let parser: PythonASTParser
let dictionary: HebrewDictionary

// Decoration types for visual rendering
// Strategy: Hide English text → Show Hebrew via `after` decoration
let englishHidingDecoration: vscode.TextEditorDecorationType
let hebrewShowingDecoration: vscode.TextEditorDecorationType

// Track suppression of our own edits to avoid recursion
let suppressingChangeCount = 0

// InlayHint provider disposable
let inlayHintDisposable: vscode.Disposable | undefined

export function activate(context: vscode.ExtensionContext) {
  const workspaceRoot = vscode.workspace.workspaceFolders?.[0]?.uri?.fsPath

  // ── Initialize core ──
  dictionary = new HebrewDictionary(workspaceRoot)
  parser = new PythonASTParser(dictionary)
  debouncedTranslator = new DebouncedTranslator(parser, 300)

  // ── Create decoration types ──
  englishHidingDecoration = vscode.window.createTextEditorDecorationType({
    textDecoration: 'none; display: none;',
  })

  hebrewShowingDecoration = vscode.window.createTextEditorDecorationType({
    after: {
      contentText: '',
      color: '#4fc3f7',
      fontWeight: 'bold',
    },
    rangeBehavior: vscode.DecorationRangeBehavior.ClosedClosed,
  })

  context.subscriptions.push(englishHidingDecoration, hebrewShowingDecoration)

  // ── Register commands ──
  context.subscriptions.push(
    vscode.commands.registerCommand('hebrewPythonLens.toggle', toggleHebrewLens),
    vscode.commands.registerCommand('hebrewPythonLens.translateToHebrew', translateToHebrew),
    vscode.commands.registerCommand('hebrewPythonLens.translateToEnglish', translateToEnglish),
  )

  // ── Text change listener (for live-typing interception) ──
  context.subscriptions.push(
    vscode.workspace.onDidChangeTextDocument(event => {
      if (!enabled || event.document.languageId !== 'python' || suppressingChangeCount > 0) return
      try {
        handleDocumentChange(event.document, event.contentChanges)
      } catch (err) {
        console.error('[HebrewLens] Error in document change handler:', err)
      }
    }),
  )

  // ── Active editor change ──
  context.subscriptions.push(
    vscode.window.onDidChangeActiveTextEditor(editor => {
      if (editor && enabled && editor.document.languageId === 'python') {
        refreshDecorations(editor)
      }
    }),
  )

  // ── Save handler (external changes) ──
  context.subscriptions.push(
    vscode.workspace.onDidSaveTextDocument(document => {
      if (enabled && document.languageId === 'python') {
        const editor = vscode.window.activeTextEditor
        if (editor && editor.document === document) refreshDecorations(editor)
      }
    }),
  )

  // InlayHints are automatically refreshed by VS Code on document changes

  // ── Register InlayHint provider ──
  registerInlayHintProvider(context)

  // ── Register Hover provider ──
  context.subscriptions.push(
    vscode.languages.registerHoverProvider('python', {
      provideHover(document, position) {
        if (!enabled) return undefined
        try {
          const wordRange = document.getWordRangeAtPosition(position)
          if (!wordRange) return undefined
          const word = document.getText(wordRange)

          // Try reverse lookup: is this a Hebrew keyword we showed?
          const englishWord = dictionary.translateToEnglish(word)
          if (englishWord) {
            return new vscode.Hover(
              new vscode.MarkdownString(
                `**${word}** → \`${englishWord}\`\n\n*Hebrew Python Lens: original English shown on hover*`,
              ),
              wordRange,
            )
          }

          // If the word is an English keyword, show the Hebrew translation
          const hebrewWord = dictionary.translateToHebrew(word)
          if (hebrewWord) {
            const doc = document.getText()
            const pos = document.offsetAt(position)
            const lineStart = document.offsetAt(new vscode.Position(position.line, 0))
            const beforeWord = pos - word.length
            // Only show if the English word exists in the document (not hidden)
            if (beforeWord >= lineStart) {
              return new vscode.Hover(
                new vscode.MarkdownString(`**${word}** ← \`${hebrewWord}\``),
                wordRange,
              )
            }
          }
        } catch {
          // Ignore hover errors
        }
        return undefined
      },
    }),
  )

  // ── Debounced translator callback ──
  debouncedTranslator.setCallback(() => {
    const editor = vscode.window.activeTextEditor
    if (editor && editor.document.languageId === 'python') {
      refreshDecorations(editor)
    }
  })

  // ── Initial decoration ──
  if (vscode.window.activeTextEditor) {
    refreshDecorations(vscode.window.activeTextEditor)
  }

  console.log('[HebrewLens] Activated ✓')
}

// ─────────────────────────────────────────────
//  InlayHint Provider
// ─────────────────────────────────────────────

function registerInlayHintProvider(context: vscode.ExtensionContext) {
  const provider: vscode.InlayHintsProvider = {
    provideInlayHints(document, _range, _token) {
      if (!enabled || document.languageId !== 'python') return []

      const hints: vscode.InlayHint[] = []
      const code = document.getText()
      const tokens = parser.parse(code)

      for (const token of tokens) {
        if (!token.hebrewTranslation || token.type === 'string' || token.type === 'comment') continue

        const position = new vscode.Position(token.startLine, token.endColumn)

        const hint = new vscode.InlayHint(
          position,
          ` ← ${token.hebrewTranslation}`,
          // InlayHintKind.Label available in VS Code 1.90+; fallback to undefined
          undefined as any,
        )

        hint.paddingLeft = false
        hint.paddingRight = true

        hint.tooltip = new vscode.MarkdownString(
          `**Hebrew Python Lens**  \nOriginal: \`${token.text}\`  \nHebrew: \`${token.hebrewTranslation}\``,
        )

        hints.push(hint)
      }

      return hints
    },
  }

  context.subscriptions.push(vscode.languages.registerInlayHintsProvider('python', provider))
}

// ─────────────────────────────────────────────
//  Commands
// ─────────────────────────────────────────────

function toggleHebrewLens() {
  enabled = !enabled
  vscode.window.showInformationMessage(
    `Hebrew Python Lens is now ${enabled ? '✅ enabled' : '❌ disabled'}`,
  )

  const editor = vscode.window.activeTextEditor
  if (editor) {
    if (enabled) {
      refreshDecorations(editor)
    } else {
      clearDecorations(editor)
    }
  }
}

function translateToHebrew() {
  const editor = vscode.window.activeTextEditor
  if (!editor || editor.document.languageId !== 'python') {
    vscode.window.showWarningMessage('This command only works with Python files')
    return
  }

  const englishCode = editor.document.getText()
  const hebrewCode = parser.translateCodeToHebrew(englishCode)

  vscode.workspace
    .openTextDocument({ language: 'python', content: hebrewCode })
    .then(doc => vscode.window.showTextDocument(doc))
}

function translateToEnglish() {
  const editor = vscode.window.activeTextEditor
  if (!editor || editor.document.languageId !== 'python') {
    vscode.window.showWarningMessage('This command only works with Python files')
    return
  }

  const hebrewCode = editor.document.getText()
  const englishCode = parser.translateCodeToEnglish(hebrewCode)

  vscode.workspace
    .openTextDocument({ language: 'python', content: englishCode })
    .then(doc => vscode.window.showTextDocument(doc))
}

// ─────────────────────────────────────────────
//  Live Typing Interception
// ─────────────────────────────────────────────

function handleDocumentChange(
  document: vscode.TextDocument,
  contentChanges: readonly vscode.TextDocumentContentChangeEvent[],
) {
  const editor = vscode.window.activeTextEditor
  if (!editor || editor.document !== document) return

  for (const change of contentChanges) {
    const inserted = change.text
    const boundaryChars = [' ', ':', '\n', '(', ')', '[', ']', '{', '}', ',', ';', '.', '\t']

    // If this is NOT a boundary character or this is a delete (rangeLength > 0), just refresh
    if (!boundaryChars.includes(inserted) || change.rangeLength > 0) {
      debouncedTranslator.translate(document.getText())
      continue
    }

    // A delimiter was typed — check if there's a Hebrew word before it
    const line = document.lineAt(change.range.start.line)
    const lineText = line.text
    const cursorPos = change.range.start.character

    const wordMatch = lineText.substring(0, cursorPos).match(/(\S+)$/)
    if (!wordMatch) {
      debouncedTranslator.translate(document.getText())
      continue
    }

    const hebrewWord = wordMatch[1]
    const wordStart = cursorPos - hebrewWord.length

    const englishWord = dictionary.translateToEnglish(hebrewWord)
    if (!englishWord) {
      debouncedTranslator.translate(document.getText())
      continue
    }

    // ── Perform the replacement ──
    // Use undoStopBefore: true so the user can undo BOTH the replacement AND the boundary character
    const range = new vscode.Range(
      change.range.start.line,
      wordStart,
      change.range.start.line,
      cursorPos,
    )

    suppressingChangeCount++
    editor
      .edit(
        editBuilder => {
          editBuilder.replace(range, englishWord + inserted)
        },
        { undoStopBefore: false, undoStopAfter: true },
      )
      .then(
        () => {
          suppressingChangeCount = Math.max(0, suppressingChangeCount - 1)
          refreshDecorations(editor)
          // InlayHints are automatically refreshed by VS Code on document changes
        },
        () => {
          suppressingChangeCount = Math.max(0, suppressingChangeCount - 1)
        },
      )

    // Safety release timer
    setTimeout(() => {
      suppressingChangeCount = 0
    }, 200)
  }
}

// ─────────────────────────────────────────────
//  Decoration Rendering
// ─────────────────────────────────────────────

function refreshDecorations(editor: vscode.TextEditor) {
  if (!enabled) return

  try {
    const code = editor.document.getText()
    const tokens = parser.parse(code)

    const englishRanges: vscode.Range[] = []
    const hebrewDecorations: vscode.DecorationOptions[] = []

    for (const token of tokens) {
      if (!token.hebrewTranslation || token.type === 'string' || token.type === 'comment') continue

      const range = new vscode.Range(
        token.startLine,
        token.startColumn,
        token.endLine,
        token.endColumn,
      )

      englishRanges.push(range)
      hebrewDecorations.push({
        range,
        renderOptions: {
          after: {
            contentText: token.hebrewTranslation,
            color: '#4fc3f7',
            fontWeight: 'bold',
          },
        },
      })
    }

    editor.setDecorations(englishHidingDecoration, englishRanges)
    editor.setDecorations(hebrewShowingDecoration, hebrewDecorations)
  } catch (err) {
    console.error('[HebrewLens] Error updating decorations:', err)
  }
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
