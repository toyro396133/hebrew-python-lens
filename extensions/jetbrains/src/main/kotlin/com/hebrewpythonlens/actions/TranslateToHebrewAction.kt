package com.hebrewpythonlens.actions

import com.hebrewpythonlens.core.HebrewDictionary
import com.hebrewpythonlens.core.PythonASTParser
import com.intellij.openapi.actionSystem.AnAction
import com.intellij.openapi.actionSystem.AnActionEvent
import com.intellij.openapi.actionSystem.CommonDataKeys
import com.intellij.openapi.command.WriteCommandAction
import com.intellij.openapi.editor.Editor
import com.intellij.openapi.fileEditor.FileDocumentManager
import com.intellij.openapi.ui.Messages
import com.intellij.openapi.vfs.VirtualFile

class TranslateToHebrewAction : AnAction() {
    override fun actionPerformed(e: AnActionEvent) {
        val editor = e.getData(CommonDataKeys.EDITOR)
        val file = e.getData(CommonDataKeys.VIRTUAL_FILE)
        
        if (editor == null || file?.extension != "py") {
            Messages.showWarningDialog("This action only works with Python files", "Error")
            return
        }

        try {
            val dictionary = HebrewDictionary()
            val parser = PythonASTParser(dictionary)
            val document = editor.document
            val englishCode = document.text
            val hebrewCode = parser.translateCodeToHebrew(englishCode)

            WriteCommandAction.runWriteCommandAction(editor.project) {
                document.setText(hebrewCode)
            }

            Messages.showInfoMessage("File translated to Hebrew successfully", "Success")
        } catch (e: Exception) {
            Messages.showErrorDialog("Error translating file: ${e.message}", "Error")
        }
    }

    override fun update(e: AnActionEvent) {
        val project = e.project
        val file = e.getData(CommonDataKeys.VIRTUAL_FILE)
        e.presentation.isEnabledAndVisible = project != null && file?.extension == "py"
    }
}