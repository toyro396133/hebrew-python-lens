package com.hebrewpythonlens.actions

import com.hebrewpythonlens.core.HebrewDictionary
import com.hebrewpythonlens.core.PythonASTParser
import com.intellij.openapi.actionSystem.AnAction
import com.intellij.openapi.actionSystem.AnActionEvent
import com.intellij.openapi.actionSystem.CommonDataKeys
import com.intellij.openapi.ui.Messages

class ToggleAction : AnAction() {
    companion object {
        private var enabled = true
    }

    override fun actionPerformed(e: AnActionEvent) {
        enabled = !enabled
        val message = "Hebrew Python Lens is now ${if (enabled) "enabled" else "disabled"}"
        Messages.showInfoMessage(message, "Hebrew Python Lens")
        
        if (!enabled) {
            val editor = e.getData(CommonDataKeys.EDITOR)
            editor?.let {
                it.inlayModel.removeAllInlineElements()
            }
        }
    }

    override fun update(e: AnActionEvent) {
        val project = e.project
        val file = e.getData(CommonDataKeys.VIRTUAL_FILE)
        e.presentation.isEnabledAndVisible = project != null && file?.extension == "py"
    }

    fun isEnabled(): Boolean = enabled
}