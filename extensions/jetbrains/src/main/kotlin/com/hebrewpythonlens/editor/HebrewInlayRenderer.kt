package com.hebrewpythonlens.editor

import com.intellij.openapi.editor.Inlay
import com.intellij.openapi.editor.markup.TextAttributes
import java.awt.Font
import java.awt.Graphics
import java.awt.Rectangle

class HebrewInlayRenderer(private val hebrewText: String) : com.intellij.openapi.editor.impl.inlay.InlayRenderer() {
    override fun paint(inlay: Inlay, g: Graphics, targetRegion: Rectangle, textAttributes: TextAttributes) {
        val font = Font("Segoe UI", Font.BOLD, 12)
        g.font = font
        
        val metrics = g.getFontMetrics(font)
        val textWidth = metrics.stringWidth(hebrewText)
        val textHeight = metrics.height
        
        val x = targetRegion.x
        val y = targetRegion.y + (targetRegion.height - textHeight) / 2 + metrics.ascent
        
        g.color = textAttributes.foregroundColor ?: java.awt.Color(0, 120, 215)
        g.drawString(hebrewText, x, y)
    }

    override fun getHeight(): Int {
        return 16
    }

    override fun getWidth(inlay: Inlay): Int {
        val font = Font("Segoe UI", Font.BOLD, 12)
        val metrics = java.awt.Toolkit.getDefaultToolkit().getFontMetrics(font)
        return metrics.stringWidth(hebrewText) + 4
    }
}