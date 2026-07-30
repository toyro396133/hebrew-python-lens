package com.hebrewpythonlens.editor

import com.hebrewpythonlens.core.DebouncedTranslator
import com.hebrewpythonlens.core.HebrewDictionary
import com.hebrewpythonlens.core.PythonASTParser
import com.intellij.openapi.editor.event.DocumentEvent
import com.intellij.openapi.editor.event.DocumentListener
import com.intellij.openapi.fileEditor.FileDocumentManager
import com.intellij.openapi.fileEditor.FileEditorManager
import com.intellij.openapi.fileEditor.FileEditorManagerListener
import com.intellij.openapi.project.Project
import com.intellij.openapi.project.ProjectManager
import com.intellij.openapi.vfs.VirtualFile

class EditorFactoryListener : FileEditorManagerListener {
    private val translators = mutableMapOf<Project, DebouncedTranslator>()
    private val documentListeners = mutableMapOf<com.intellij.openapi.editor.Document, DocumentListener>()

    override fun fileOpened(source: FileEditorManager, file: VirtualFile) {
        if (file.extension == "py") {
            val project = source.project
            val translator = translators.getOrPut(project) {
                val dictionary = HebrewDictionary()
                val parser = PythonASTParser(dictionary)
                val translator = DebouncedTranslator(parser)
                
                translator.setCallback(object : com.hebrewpythonlens.core.TranslationCallback {
                    override fun onTranslation(englishCode: String, hebrewCode: String) {
                        val editors = FileEditorManager.getInstance(project).allEditors
                        editors.forEach { editor ->
                            if (editor.file == file) {
                                updateInlayHints(editor, hebrewCode)
                            }
                        }
                    }
                })
                
                translator
            }

            val document = FileDocumentManager.getInstance().getDocument(file)
            document?.let { doc ->
                val listener = object : DocumentListener {
                    override fun documentChanged(event: DocumentEvent) {
                        if (isPythonFile(event.document)) {
                            val code = event.document.text
                            translator.translate(code)
                        }
                    }
                }
                
                doc.addDocumentListener(listener)
                documentListeners[doc] = listener
            }
        }
    }

    override fun fileClosed(source: FileEditorManager, file: VirtualFile) {
        val document = FileDocumentManager.getInstance().getDocument(file)
        document?.let { doc ->
            documentListeners[doc]?.let { listener ->
                doc.removeDocumentListener(listener)
                documentListeners.remove(doc)
            }
        }
    }

    private fun isPythonFile(document: com.intellij.openapi.editor.Document): Boolean {
        val file = FileDocumentManager.getInstance().getFile(document)
        return file?.extension == "py"
    }

    private fun updateInlayHints(editor: com.intellij.openapi.fileEditor.TextEditor, hebrewCode: String) {
        val inlayModel = editor.editor.inlayModel
        val project = editor.editor.project ?: return

        // Clear existing inlays
        inlayModel.removeAllInlineElements()

        // Parse the current code and add inlays
        val dictionary = HebrewDictionary()
        val parser = PythonASTParser(dictionary)
        val tokens = parser.parse(editor.editor.document.text)

        tokens.forEach { token ->
            if (token.hebrewTranslation != null && token.type != com.hebrewpythonlens.core.TokenType.STRING && token.type != com.hebrewpythonlens.core.TokenType.COMMENT) {
                val offset = editor.editor.document.getLineStartOffset(token.startLine) + token.startColumn
                
                inlayModel.addInlineElement(
                    offset,
                    com.hebrewpythonlens.editor.HebrewInlayRenderer(token.hebrewTranslation)
                )
            }
        }
    }
}