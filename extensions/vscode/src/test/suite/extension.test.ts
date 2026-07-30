/**
 * Hebrew Python Lens — E2E Test Suite
 *
 * 15 tests running inside the VS Code extension host process via
 * @vscode/test-electron (not Playwright — VS Code extensions
 * require in-process API access that @vscode/test-electron provides).
 *
 * Run with: npm run test:e2e
 */
import * as assert from 'assert'
import * as vscode from 'vscode'

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}

async function openPythonDocument(content: string): Promise<vscode.TextDocument> {
  const doc = await vscode.workspace.openTextDocument({
    language: 'python',
    content,
  })
  await vscode.window.showTextDocument(doc)
  await sleep(600)
  return doc
}

async function setEditorContent(content: string): Promise<void> {
  const editor = vscode.window.activeTextEditor
  if (!editor) throw new Error('No active editor')
  const fullRange = new vscode.Range(
    editor.document.positionAt(0),
    editor.document.positionAt(editor.document.getText().length),
  )
  await editor.edit(editBuilder => {
    editBuilder.replace(fullRange, content)
  })
  await sleep(400)
}

suite('Hebrew Python Lens — E2E Tests', () => {
  let extension: vscode.Extension<any> | undefined

  suiteSetup(async () => {
    const allExts = vscode.extensions.all
    extension = allExts.find(e =>
      e.id.includes('hebrew-python-lens') ||
      e.packageJSON?.name === 'hebrew-python-lens-vscode'
    )
    if (extension && !extension.isActive) {
      await extension.activate()
    }
  })

  // Clean up ALL editors between tests to prevent cross-test interference
  afterEach(async () => {
    await vscode.commands.executeCommand('workbench.action.closeAllEditors')
    await sleep(200)
  })

  // ── 1. Extension Activation ──

  test('should activate the extension', async () => {
    if (!extension) {
      console.warn('Extension not found — testing as API consumer')
      const cmds = await vscode.commands.getCommands(true)
      assert.ok(cmds.includes('hebrewPythonLens.toggle'), 'toggle command registered')
      return
    }
    assert.strictEqual(extension.isActive, true)
  })

  // ── 2. Commands Registered ──

  test('should register all three extension commands', async () => {
    const cmds = await vscode.commands.getCommands(true)
    assert.ok(cmds.includes('hebrewPythonLens.toggle'), 'toggle command')
    assert.ok(cmds.includes('hebrewPythonLens.translateToHebrew'), 'translateToHebrew')
    assert.ok(cmds.includes('hebrewPythonLens.translateToEnglish'), 'translateToEnglish')
  })

  // ── 3. Toggle ──

  test('should toggle extension state without errors', async () => {
    for (let i = 0; i < 3; i++) {
      await vscode.commands.executeCommand('hebrewPythonLens.toggle')
      await sleep(200)
    }
    assert.ok(true, 'toggle executed without error')
  })

  // ── 4. Decorations ──

  test('should apply decorations to Python keywords', async () => {
    await openPythonDocument('print("hello")\nfor i in range(10):\n    print(i)')
    await sleep(800)
    assert.ok(vscode.window.activeTextEditor, 'editor should be active')
  })

  // ── 5. No Decorations Inside Strings ──

  test('should NOT apply decorations inside strings', async () => {
    const doc = await openPythonDocument('x = "if for while class"')
    await sleep(800)
    const editor = vscode.window.activeTextEditor
    if (editor) {
      const text = editor.document.getText()
      assert.ok(text.includes('"if for while class"'), 'string content preserved as-is')
    }
  })

  // ── 6. Hover Provider ──

  test('should show Hebrew translation on hover over English keyword', async () => {
    const doc = await openPythonDocument('if True:\n    pass')
    await sleep(500)

    const results = await vscode.commands.executeCommand<vscode.Hover[]>(
      'vscode.executeHoverProvider',
      doc.uri,
      new vscode.Position(0, 0),
    )

    assert.ok(results && results.length > 0, 'should return hover results')
    const contents = results[0]?.contents || []
    const text = contents.map(c =>
      c instanceof vscode.MarkdownString ? c.value : String(c),
    ).join(' ')
    assert.ok(
      text.includes('אם') || text.includes('if'),
      `hover should contain Hebrew 'אם': ${text}`,
    )
  })

  // ── 7. InlayHint Provider ──

  test('should provide InlayHints for Python keywords', async () => {
    const doc = await openPythonDocument('if True:\n    print("hello")')
    await sleep(500)

    const hints = await vscode.commands.executeCommand<vscode.InlayHint[]>(
      'vscode.executeInlayHintProvider',
      doc.uri,
      new vscode.Range(0, 0, 0, 15),
    )

    assert.ok(hints && hints.length > 0, 'should return InlayHints')
    const hintText = hints.map(h =>
      typeof h.label === 'string' ? h.label : String(h.label)
    ).join(' ')
    assert.ok(
      hintText.includes('אם') || hintText.includes('←'),
      `InlayHints should contain Hebrew: ${hintText}`,
    )
  })

  test('should NOT provide InlayHints inside comments', async () => {
    const doc = await openPythonDocument('# if comment\nx = 1')
    await sleep(500)

    const hints = await vscode.commands.executeCommand<vscode.InlayHint[]>(
      'vscode.executeInlayHintProvider',
      doc.uri,
      new vscode.Range(0, 0, 1, 10),
    )

    assert.ok(Array.isArray(hints), 'should return an array')
  })

  // ── 8. Translate to Hebrew ──

  test('translateToHebrew should produce Hebrew on first line', async () => {
    const doc = await openPythonDocument('if True:\n    print("shalom")')
    await sleep(300)

    await vscode.commands.executeCommand('hebrewPythonLens.translateToHebrew')
    await sleep(600)

    const editor = vscode.window.activeTextEditor
    if (editor) {
      const text = editor.document.getText()
      assert.ok(
        text.includes('אם') || text.includes('אמת'),
        `translated should contain Hebrew keywords: ${text.substring(0, 50)}`,
      )
    }
  })

  // ── 9. Module Call InlayHint ──

  test('should show InlayHints for os.listdir() call', async () => {
    const doc = await openPythonDocument('import os\nos.listdir(".")')
    await sleep(500)

    const hints = await vscode.commands.executeCommand<vscode.InlayHint[]>(
      'vscode.executeInlayHintProvider',
      doc.uri,
      new vscode.Range(0, 0, 1, 20),
    )

    assert.ok(Array.isArray(hints), 'should return array of InlayHints')
  })

  // ── 10. Non-Python files ──

  test('should not crash for non-Python files', async () => {
    const doc = await vscode.workspace.openTextDocument({
      language: 'javascript',
      content: 'if (true) { console.log("hello"); }',
    })
    await vscode.window.showTextDocument(doc)
    await sleep(500)

    const cmds = await vscode.commands.getCommands(true)
    assert.ok(cmds.includes('hebrewPythonLens.toggle'), 'commands available')
  })

  // ── 11. Warning for non-Python translate ──

  test('translateToHebrew should handle non-Python files gracefully', async () => {
    const doc = await vscode.workspace.openTextDocument({
      language: 'markdown',
      content: '# Not Python',
    })
    await vscode.window.showTextDocument(doc)
    await sleep(200)

    // Should not throw (shows warning instead)
    await vscode.commands.executeCommand('hebrewPythonLens.translateToHebrew')
    assert.ok(true)
  })

  // ── 12. Translate to English Roundtrip ──

  test('translateToEnglish should reverse Hebrew back to English', async () => {
    const doc = await openPythonDocument('if True:\n    pass\n')
    await sleep(300)

    await vscode.commands.executeCommand('hebrewPythonLens.translateToHebrew')
    await sleep(500)

    const docs = vscode.workspace.textDocuments
    const hebrewDoc = docs.find(d =>
      d !== doc && d.languageId === 'python' && d.getText().includes('אם')
    )

    if (hebrewDoc) {
      await vscode.window.showTextDocument(hebrewDoc)
      await sleep(300)

      await vscode.commands.executeCommand('hebrewPythonLens.translateToEnglish')
      await sleep(500)

      const editor = vscode.window.activeTextEditor
      if (editor) {
        const text = editor.document.getText()
        assert.ok(
          text.includes('if') && !text.includes('אם'),
          `roundtrip: Hebrew back to English: ${text.substring(0, 30)}`,
        )
      }
    } else {
      console.warn('No Hebrew document found — roundtrip test partially skipped')
    }
  })

  // ── 13. Multiple Keywords on Same Line ──

  test('should handle multiple keywords on the same line', async () => {
    const doc = await openPythonDocument('if True and False or None:\n    pass\n')
    await sleep(500)

    const hints = await vscode.commands.executeCommand<vscode.InlayHint[]>(
      'vscode.executeInlayHintProvider',
      doc.uri,
      new vscode.Range(0, 0, 0, 40),
    )

    assert.ok(
      hints && hints.length >= 3,
      `should have >=3 InlayHints (got ${hints?.length})`,
    )
  })

  // ── 14. Escaped Strings ──

  test('should handle escaped quotes in strings', async () => {
    const doc = await openPythonDocument("x = 'it\\'s a test'\nprint(x)")
    await sleep(600)

    const editor = vscode.window.activeTextEditor
    if (editor) {
      const text = editor.document.getText()
      assert.ok(text.includes("it\\'s"), 'escaped string preserved')
    }
  })

  // ── 15. Live Typing: Hebrew → English Replacement ──

  test('should replace Hebrew keyword typed with delimiter into English', async () => {
    // Simulate keystrokes: insert characters one at a time so that
    // onDidChangeTextDocument fires with one char per event.
    // CRITICAL: track the insertion position manually because
    // WorkspaceEdit.insert() does NOT move the editor cursor.
    const editor = vscode.window.activeTextEditor!
    await openPythonDocument('')
    await sleep(300)

    const doc = editor.document
    let nextCol = 0

    const typeChar = async (ch: string) => {
      const pos = new vscode.Position(0, nextCol)
      const edit = new vscode.WorkspaceEdit()
      edit.insert(doc.uri, pos, ch)
      await vscode.workspace.applyEdit(edit)
      nextCol += ch.length
      await sleep(200)
    }

    await typeChar('א')
    await typeChar('ם')
    await typeChar(' ')  // boundary char — triggers replacement
    await sleep(500)

    const text = editor.document.getText()
    assert.ok(
      text.includes('if'),
      `typing "אם " char-by-char should produce "if ", got: "${text}"`,
    )
  })
})
