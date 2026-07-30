package com.hebrewpythonlens.core

import java.util.Timer
import java.util.TimerTask

interface TranslationCallback {
    fun onTranslation(englishCode: String, hebrewCode: String)
}

class DebouncedTranslator(
    private val parser: PythonASTParser,
    private var debounceDelay: Long = 300
) {
    private var timer: Timer? = null
    private var lastCode: String = ""
    private var callback: TranslationCallback? = null

    fun setCallback(callback: TranslationCallback) {
        this.callback = callback
    }

    fun setDebounceDelay(delay: Long) {
        this.debounceDelay = delay
    }

    fun translate(code: String) {
        // Cancel previous timer
        timer?.cancel()

        // Don't process if code hasn't changed
        if (code == lastCode) {
            return
        }

        lastCode = code

        // Set new timer
        timer = Timer().apply {
            schedule(object : TimerTask() {
                override fun run() {
                    performTranslation(code)
                }
            }, debounceDelay)
        }
    }

    private fun performTranslation(code: String) {
        try {
            val hebrewCode = parser.translateCodeToHebrew(code)
            callback?.onTranslation(code, hebrewCode)
        } catch (e: Exception) {
            println("Translation error: ${e.message}")
        }
    }

    fun cancel() {
        timer?.cancel()
        timer = null
    }

    fun translateImmediate(code: String): String {
        return parser.translateCodeToHebrew(code)
    }

    fun getLastCode(): String = lastCode

    fun reset() {
        cancel()
        lastCode = ""
    }
}