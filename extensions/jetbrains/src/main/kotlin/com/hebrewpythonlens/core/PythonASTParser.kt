package com.hebrewpythonlens.core

import java.util.regex.Pattern

data class TokenInfo(
    val text: String,
    val startLine: Int,
    val startColumn: Int,
    val endLine: Int,
    val endColumn: Int,
    val type: TokenType,
    val hebrewTranslation: String? = null
)

enum class TokenType {
    KEYWORD, IDENTIFIER, STRING, COMMENT, OPERATOR, BUILTIN
}

class PythonASTParser(private val dictionary: HebrewDictionary) {
    private var keywordRegex: Pattern
    private var stringRegex: Pattern
    private var commentRegex: Pattern
    private var operatorRegex: Pattern

    init {
        val allKeywords = dictionary.getAllEnglishKeywords().joinToString("|")
        keywordRegex = Pattern.compile("\\b($allKeywords)\\b")
        stringRegex = Pattern.compile("(['\"])(?:(?!\\1|\\\\).|\\\\.)*\\1")
        commentRegex = Pattern.compile("#.*")
        operatorRegex = Pattern.compile("==|!=|<=|>=|\\+=|-=|\\*=|/=|//=|%=|\\*\\*=|&=|\\|=|\\^=|<<=|>>=|&|\\||\\^|~|<<|>>|//|/|\\*|\\+|-|%|\\*\\*|<|>")
    }

    fun parse(code: String): List<TokenInfo> {
        val tokens = mutableListOf<TokenInfo>()
        val lines = code.split("\n")

        for (lineNum in lines.indices) {
            val lineTokens = parseLine(lines[lineNum], lineNum)
            tokens.addAll(lineTokens)
        }

        return tokens
    }

    private fun parseLine(line: String, lineNum: Int): List<TokenInfo> {
        val tokens = mutableListOf<TokenInfo>()

        // First, identify and skip strings and comments
        val stringMatches = findMatches(line, stringRegex)
        val commentMatches = findMatches(line, commentRegex)

        // Create a set of positions to skip
        val skipPositions = mutableSetOf<Int>()
        stringMatches.forEach { match ->
            for (i in match.start until match.end) {
                skipPositions.add(i)
            }
        }
        commentMatches.forEach { match ->
            for (i in match.start until match.end) {
                skipPositions.add(i)
            }
        }

        // Add string tokens
        stringMatches.forEach { match ->
            tokens.add(TokenInfo(
                text = match.text,
                startLine = lineNum,
                startColumn = match.start,
                endLine = lineNum,
                endColumn = match.end,
                type = TokenType.STRING
            ))
        }

        // Add comment tokens
        commentMatches.forEach { match ->
            tokens.add(TokenInfo(
                text = match.text,
                startLine = lineNum,
                startColumn = match.start,
                endLine = lineNum,
                endColumn = match.end,
                type = TokenType.COMMENT
            ))
        }

        // Find keywords and operators (not in strings/comments)
        val keywordMatches = findMatches(line, keywordRegex)
        keywordMatches.forEach { match ->
            // Skip if inside string or comment
            if (isPositionInSkipRange(match.start, skipPositions)) {
                return@forEach
            }

            val hebrewTranslation = dictionary.translateToHebrew(match.text)
            var tokenType = TokenType.KEYWORD

            if (dictionary.isBuiltinFunction(match.text)) {
                tokenType = TokenType.BUILTIN
            } else if (dictionary.isOperator(match.text)) {
                tokenType = TokenType.OPERATOR
            }

            tokens.add(TokenInfo(
                text = match.text,
                startLine = lineNum,
                startColumn = match.start,
                endLine = lineNum,
                endColumn = match.end,
                type = tokenType,
                hebrewTranslation = hebrewTranslation
            ))
        }

        // Find operators that might not be caught by keyword regex
        val operatorMatches = findMatches(line, operatorRegex)
        operatorMatches.forEach { match ->
            // Skip if inside string or comment
            if (isPositionInSkipRange(match.start, skipPositions)) {
                return@forEach
            }

            val hebrewTranslation = dictionary.translateToHebrew(match.text)
            if (hebrewTranslation != null) {
                tokens.add(TokenInfo(
                    text = match.text,
                    startLine = lineNum,
                    startColumn = match.start,
                    endLine = lineNum,
                    endColumn = match.end,
                    type = TokenType.OPERATOR,
                    hebrewTranslation = hebrewTranslation
                ))
            }
        })

        return tokens.sortedBy { it.startColumn }
    }

    private fun findMatches(text: String, regex: Pattern): List<MatchResult> {
        val matches = mutableListOf<MatchResult>()
        val matcher = regex.matcher(text)

        while (matcher.find()) {
            matches.add(MatchResult(
                text = matcher.group(),
                start = matcher.start(),
                end = matcher.end()
            ))
        }

        return matches
    }

    private fun isPositionInSkipRange(position: Int, skipPositions: Set<Int>): Boolean {
        return position in skipPositions
    }

    fun translateCodeToHebrew(code: String): String {
        val tokens = parse(code)
        var result = code

        // Process tokens in reverse order to maintain correct positions
        val sortedTokens = tokens.sortedWith(compareByDescending<TokenInfo> { it.startLine }.thenByDescending { it.startColumn })

        for (token in sortedTokens) {
            if (token.hebrewTranslation != null && token.type != TokenType.STRING && token.type != TokenType.COMMENT) {
                val lines = result.split("\n").toMutableList()
                val line = lines[token.startLine]

                val before = line.substring(0, token.startColumn)
                val after = line.substring(token.endColumn)

                lines[token.startLine] = before + token.hebrewTranslation + after
                result = lines.joinToString("\n")
            }
        }

        return result
    }

    fun translateCodeToEnglish(code: String): String {
        val lines = code.split("\n").toMutableList()

        for (lineNum in lines.indices) {
            val line = lines[lineNum]
            var translatedLine = line

            // Skip strings and comments
            val stringMatches = findMatches(line, stringRegex)
            val commentMatches = findMatches(line, commentRegex)

            val skipPositions = mutableSetOf<Int>()
            stringMatches.forEach { match ->
                for (i in match.start until match.end) {
                    skipPositions.add(i)
                }
            }
            commentMatches.forEach { match ->
                for (i in match.start until match.end) {
                    skipPositions.add(i)
                }
            }

            // Translate Hebrew keywords to English
            val hebrewKeywords = dictionary.getAllHebrewKeywords()

            for (hebrewKeyword in hebrewKeywords) {
                val regex = Pattern.compile("\\b$hebrewKeyword\\b")
                val matcher = regex.matcher(line)

                val sb = StringBuilder()
                var lastEnd = 0

                while (matcher.find()) {
                    if (!isPositionInSkipRange(matcher.start(), skipPositions)) {
                        val englishTranslation = dictionary.translateToEnglish(hebrewKeyword)
                        if (englishTranslation != null) {
                            sb.append(line.substring(lastEnd, matcher.start()))
                            sb.append(englishTranslation)
                            lastEnd = matcher.end()
                        }
                    }
                }

                if (lastEnd > 0) {
                    sb.append(line.substring(lastEnd))
                    translatedLine = sb.toString()
                }
            }

            lines[lineNum] = translatedLine
        }

        return lines.joinToString("\n")
    }

    private data class MatchResult(
        val text: String,
        val start: Int,
        val end: Int
    )
}