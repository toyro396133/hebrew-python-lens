package com.hebrewpythonlens.core

import com.google.gson.Gson
import com.google.gson.reflect.TypeToken
import java.io.InputStreamReader

class HebrewDictionary {
    private val pythonKeywords: Map<String, String>
    private val builtinFunctions: Map<String, String>
    private val operators: Map<String, String>

    init {
        val gson = Gson()
        val inputStream = javaClass.classLoader.getResourceAsStream("hebrew_map.json")
        val reader = InputStreamReader(inputStream)
        val mapType = object : TypeToken<Map<String, Map<String, String>>>() {}.type
        val data: Map<String, Map<String, String>> = gson.fromJson(reader, mapType)
        
        pythonKeywords = data["python_keywords"] ?: emptyMap()
        builtinFunctions = data["builtin_functions"] ?: emptyMap()
        operators = data["operators"] ?: emptyMap()
    }

    fun translateToHebrew(englishWord: String): String? {
        return pythonKeywords[englishWord] 
            ?: builtinFunctions[englishWord] 
            ?: operators[englishWord]
    }

    fun translateToEnglish(hebrewWord: String): String? {
        pythonKeywords.entries.find { it.value == hebrewWord }?.key?.let { return it }
        builtinFunctions.entries.find { it.value == hebrewWord }?.key?.let { return it }
        operators.entries.find { it.value == hebrewWord }?.key?.let { return it }
        return null
    }

    fun getAllEnglishKeywords(): Set<String> {
        return pythonKeywords.keys + builtinFunctions.keys + operators.keys
    }

    fun getAllHebrewKeywords(): Set<String> {
        return pythonKeywords.values + builtinFunctions.values + operators.values
    }

    fun isPythonKeyword(word: String): Boolean = word in pythonKeywords
    fun isBuiltinFunction(word: String): Boolean = word in builtinFunctions
    fun isOperator(word: String): Boolean = word in operators
}