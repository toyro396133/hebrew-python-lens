import * as vscode from 'vscode';
import { HebrewDictionary, PythonASTParser, DebouncedTranslator } from '@hebrew-python-lens/core';

let enabled: boolean = true;
let debouncedTranslator: DebouncedTranslator;
let parser: PythonASTParser;
let dictionary: HebrewDictionary;

// Decoration types for hiding English text and showing Hebrew
let englishHidingDecoration: vscode.TextEditorDecorationType;
let hebrewShowingDecoration: vscode.TextEditorDecorationType;

export function activate(context: vscode.ExtensionContext) {
    console.log('Hebrew Python Lens is now active!');

    // Initialize core components
    dictionary = new HebrewDictionary();
    parser = new PythonASTParser(dictionary);
    debouncedTranslator = new DebouncedTranslator(parser, 300);

    // Create decoration types
    englishHidingDecoration = vscode.window.createTextEditorDecorationType({
        textDecoration: 'none; display: none;'
    });

    hebrewShowingDecoration = vscode.window.createTextEditorDecorationType({
        after: {
            contentText: '',
            color: '#ffffff',
            fontWeight: 'bold'
        },
        rangeBehavior: vscode.DecorationRangeBehavior.ClosedClosed
    });

    // Register commands
    const toggleCommand = vscode.commands.registerCommand('hebrewPythonLens.toggle', toggleHebrewLens);
    const translateToHebrewCommand = vscode.commands.registerCommand('hebrewPythonLens.translateToHebrew', translateToHebrew);
    const translateToEnglishCommand = vscode.commands.registerCommand('hebrewPythonLens.translateToEnglish', translateToEnglish);

    context.subscriptions.push(toggleCommand, translateToHebrewCommand, translateToEnglishCommand);

    // Listen to text document changes
    const textDocumentChangeDisposable = vscode.workspace.onDidChangeTextDocument(event => {
        if (enabled && event.document.languageId === 'python') {
            handleDocumentChange(event.document);
        }
    });

    // Listen to active editor changes
    const activeEditorChangeDisposable = vscode.window.onDidChangeActiveTextEditor(editor => {
        if (editor && enabled && editor.document.languageId === 'python') {
            updateDecorations(editor);
        }
    });

    context.subscriptions.push(textDocumentChangeDisposable, activeEditorChangeDisposable);

    // Initial decoration update for active editor
    if (vscode.window.activeTextEditor) {
        updateDecorations(vscode.window.activeTextEditor);
    }

    // Set up debounced translator callback
    debouncedTranslator.setCallback((englishCode, hebrewCode) => {
        const activeEditor = vscode.window.activeTextEditor;
        if (activeEditor && activeEditor.document.languageId === 'python') {
            updateDecorations(activeEditor);
        }
    });
}

function toggleHebrewLens() {
    enabled = !enabled;
    vscode.window.showInformationMessage(`Hebrew Python Lens is now ${enabled ? 'enabled' : 'disabled'}`);
    
    if (vscode.window.activeTextEditor) {
        if (enabled) {
            updateDecorations(vscode.window.activeTextEditor);
        } else {
            clearDecorations(vscode.window.activeTextEditor);
        }
    }
}

function translateToHebrew() {
    const activeEditor = vscode.window.activeTextEditor;
    if (!activeEditor || activeEditor.document.languageId !== 'python') {
        vscode.window.showWarningMessage('This command only works with Python files');
        return;
    }

    const document = activeEditor.document;
    const englishCode = document.getText();
    const hebrewCode = parser.translateCodeToHebrew(englishCode);

    // Create a new untitled document with the Hebrew translation
    vscode.workspace.openTextDocument({ language: 'python', content: hebrewCode })
        .then(doc => vscode.window.showTextDocument(doc));
}

function translateToEnglish() {
    const activeEditor = vscode.window.activeTextEditor;
    if (!activeEditor || activeEditor.document.languageId !== 'python') {
        vscode.window.showWarningMessage('This command only works with Python files');
        return;
    }

    const document = activeEditor.document;
    const hebrewCode = document.getText();
    const englishCode = parser.translateCodeToEnglish(hebrewCode);

    // Create a new untitled document with the English translation
    vscode.workspace.openTextDocument({ language: 'python', content: englishCode })
        .then(doc => vscode.window.showTextDocument(doc));
}

function handleDocumentChange(document: vscode.TextDocument) {
    const activeEditor = vscode.window.activeTextEditor;
    if (activeEditor && activeEditor.document === document) {
        const code = document.getText();
        debouncedTranslator.translate(code);
    }
}

function updateDecorations(editor: vscode.TextEditor) {
    if (!enabled) {
        return;
    }

    const document = editor.document;
    const code = document.getText();
    const tokens = parser.parse(code);

    const englishRanges: vscode.Range[] = [];
    const hebrewDecorations: vscode.DecorationOptions[] = [];

    for (const token of tokens) {
        if (token.hebrewTranslation && token.type !== 'string' && token.type !== 'comment') {
            const range = new vscode.Range(
                token.startLine,
                token.startColumn,
                token.endLine,
                token.endColumn
            );

            // Hide the English text
            englishRanges.push(range);

            // Show Hebrew translation after the hidden text
            hebrewDecorations.push({
                range: range,
                renderOptions: {
                    after: {
                        contentText: token.hebrewTranslation,
                        color: '#ffffff',
                        fontWeight: 'bold'
                    }
                }
            });
        }
    }

    // Apply decorations
    editor.setDecorations(englishHidingDecoration, englishRanges);
    editor.setDecorations(hebrewShowingDecoration, hebrewDecorations);
}

function clearDecorations(editor: vscode.TextEditor) {
    editor.setDecorations(englishHidingDecoration, []);
    editor.setDecorations(hebrewShowingDecoration, []);
}

export function deactivate() {
    if (englishHidingDecoration) {
        englishHidingDecoration.dispose();
    }
    if (hebrewShowingDecoration) {
        hebrewShowingDecoration.dispose();
    }
    if (debouncedTranslator) {
        debouncedTranslator.cancel();
    }
}