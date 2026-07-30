-- Hebrew Python Lens for Neovim
-- שכבת תצוגה דו-כיוונית בעברית לכתיבת קוד Python

local M = {}

-- Configuration
local config = {
    enabled = true,
    debounce_delay = 300,
    show_original_on_hover = true,
}

-- State
local timer = nil
local last_code = ""
local namespace = nil
local extmarks = {}

-- Dictionary
local hebrew_map = {
    python_keywords = {
        ["if"] = "אם",
        ["else"] = "אחרת",
        ["elif"] = "או_אם",
        ["for"] = "עבור",
        ["while"] = "בזמן_ש",
        ["def"] = "הגדר",
        ["class"] = "מחלקה",
        ["return"] = "החזר",
        ["import"] = "ייבא",
        ["from"] = "מ",
        ["as"] = "כ",
        ["pass"] = "עבור",
        ["break"] = "שבור",
        ["continue"] = "המשך",
        ["try"] = "נסה",
        ["except"] = "תפוס",
        ["finally"] = "לבסוף",
        ["raise"] = "זרוק",
        ["with"] = "עם",
        ["lambda"] = "למדא",
        ["yield"] = "תן",
        ["global"] = "גלובלי",
        ["nonlocal"] = "לא_מקומי",
        ["assert"] = "ודא",
        ["del"] = "מחק",
        ["in"] = "ב",
        ["is"] = "הוא",
        ["not"] = "לא",
        ["and"] = "וגם",
        ["or"] = "או",
        ["True"] = "אמת",
        ["False"] = "שקר",
        ["None"] = "ריק",
        ["async"] = "אסינכרוני",
        ["await"] = "חכה",
        ["match"] = "התאם",
        ["case"] = "מקרה",
    },
    builtin_functions = {
        ["print"] = "הדפס",
        ["len"] = "אורך",
        ["range"] = "טווח",
        ["input"] = "קלט",
        ["int"] = "מספר_שלם",
        ["float"] = "מספר_צף",
        ["str"] = "מחרוזת",
        ["list"] = "רשימה",
        ["dict"] = "מילון",
        ["set"] = "קבוצה",
        ["tuple"] = "זוג",
        ["bool"] = "בוליאני",
        ["type"] = "סוג",
        ["isinstance"] = "האם_מופע",
        ["issubclass"] = "האם_תת_מחלקה",
        ["open"] = "פתח",
        ["close"] = "סגור",
        ["read"] = "קרא",
        ["write"] = "כתוב",
        ["append"] = "הוסף_לסוף",
        ["sort"] = "מיין",
        ["reverse"] = "הפוך",
        ["sum"] = "סכום",
        ["max"] = "מקסימום",
        ["min"] = "מינימום",
        ["abs"] = "ערך_מוחלט",
        ["round"] = "עגל",
        ["pow"] = "חזקה",
        ["divmod"] = "חלוק_ושארית",
        ["enumerate"] = "מנה",
        ["zip"] = "צמד",
        ["map"] = "מפה",
        ["filter"] = "סנן",
        ["reduce"] = "צמצם",
        ["all"] = "הכל",
        ["any"] = "כלשהו",
        ["help"] = "עזרה",
        ["dir"] = "תיקייה",
        ["vars"] = "משתנים",
        ["id"] = "זהות",
        ["hash"] = "גיבוב",
        ["hex"] = "הקסדצימלי",
        ["oct"] = "אוקטלי",
        ["bin"] = "בינארי",
        ["chr"] = "תו",
        ["ord"] = "מספר_תו",
        ["format"] = "פורמט",
        ["slice"] = "חתוך",
        ["iter"] = "איטרטור",
        ["next"] = "הבא",
        ["object"] = "אובייקט",
        ["property"] = "מאפיין",
        ["staticmethod"] = "שיטה_סטטית",
        ["classmethod"] = "שיטת_מחלקה",
        ["super"] = "על",
        ["self"] = "עצמי",
    },
    operators = {
        ["=="] = "שווה_ל",
        ["!="] = "לא_שווה_ל",
        ["<"] = "קטן_מ",
        [">"] = "גדול_מ",
        ["<="] = "קטן_או_שווה_ל",
        [">="] = "גדול_או_שווה_ל",
        ["+"] = "פלוס",
        ["-"] = "מינוס",
        ["*"] = "כפול",
        ["/"] = "חלק",
        ["//"] = "חלק_שלם",
        ["%"] = "שארית",
        ["**"] = "חזקה",
        ["="] = "שווה",
        ["+="] = "פלוס_שווה",
        ["-="] = "מינוס_שווה",
        ["*="] = "כפול_שווה",
        ["/="] = "חלק_שווה",
        ["//="] = "חלק_שלם_שווה",
        ["%="] = "שארית_שווה",
        ["**="] = "חזקה_שווה",
        ["&"] = "וגם_ביטי",
        ["|"] = "או_ביטי",
        ["^"] = "אקס_אור_ביטי",
        ["~"] = "לא_ביטי",
        ["<<"] = "הזז_שמאלה",
        [">>"] = "הזז_ימינה",
        ["and"] = "וגם",
        ["or"] = "או",
        ["not"] = "לא",
        ["is"] = "הוא",
        ["in"] = "ב",
        ["not in"] = "לא_ב",
    },
}

-- Helper functions
local function translate_to_hebrew(english_word)
    if hebrew_map.python_keywords[english_word] then
        return hebrew_map.python_keywords[english_word]
    elseif hebrew_map.builtin_functions[english_word] then
        return hebrew_map.builtin_functions[english_word]
    elseif hebrew_map.operators[english_word] then
        return hebrew_map.operators[english_word]
    end
    return nil
end

local function translate_to_english(hebrew_word)
    for english, hebrew in pairs(hebrew_map.python_keywords) do
        if hebrew == hebrew_word then
            return english
        end
    end
    for english, hebrew in pairs(hebrew_map.builtin_functions) do
        if hebrew == hebrew_word then
            return english
        end
    end
    for english, hebrew in pairs(hebrew_map.operators) do
        if hebrew == hebrew_word then
            return english
        end
    end
    return nil
end

local function is_python_keyword(word)
    return hebrew_map.python_keywords[word] ~= nil
end

local function is_builtin_function(word)
    return hebrew_map.builtin_functions[word] ~= nil
end

local function is_operator(word)
    return hebrew_map.operators[word] ~= nil
end

-- AST Parser
local function parse_python_code(code)
    local tokens = {}
    local lines = vim.split(code, "\n")

    for line_num, line in ipairs(lines) do
        -- Skip strings and comments
        local skip_positions = {}
        
        -- Find strings
        for quote in line:gmatch(['(["\'])(.-)%1']) do
            local start_pos = line:find(quote, 1, true)
            if start_pos then
                local end_pos = start_pos + #quote - 1
                for i = start_pos, end_pos do
                    skip_positions[i] = true
                end
            end
        end
        
        -- Find comments
        local comment_start = line:find("#")
        if comment_start then
            for i = comment_start, #line do
                skip_positions[i] = true
            end
        end

        -- Find keywords and operators
        for word in line:gmatch("%w+") do
            local start_pos = line:find(word, 1, true)
            if start_pos and not skip_positions[start_pos] then
                local hebrew_translation = translate_to_hebrew(word)
                if hebrew_translation then
                    local token_type = "keyword"
                    if is_builtin_function(word) then
                        token_type = "builtin"
                    elseif is_operator(word) then
                        token_type = "operator"
                    end
                    
                    table.insert(tokens, {
                        text = word,
                        line = line_num - 1, -- 0-indexed for Neovim
                        start_col = start_pos - 1, -- 0-indexed
                        end_col = start_pos + #word - 1,
                        type = token_type,
                        hebrew_translation = hebrew_translation,
                    })
                end
            end
        end

        -- Find operators
        for op in line:gmatch("==|!=|<=|>=|\\+=|-=|\\*=|/=|//=|%=|\\*\\*=|&=|\\|=|\\^=|<<=|>>=|&|\\||\\^|~|<<|>>|//|/|\\*|\\+|-|%|\\*\\*|<|>") do
            local start_pos = line:find(op, 1, true)
            if start_pos and not skip_positions[start_pos] then
                local hebrew_translation = translate_to_hebrew(op)
                if hebrew_translation then
                    table.insert(tokens, {
                        text = op,
                        line = line_num - 1,
                        start_col = start_pos - 1,
                        end_col = start_pos + #op - 1,
                        type = "operator",
                        hebrew_translation = hebrew_translation,
                    })
                end
            end
        end
    end

    return tokens
end

-- Translation functions
local function translate_code_to_hebrew(code)
    local tokens = parse_python_code(code)
    local result = code

    -- Process tokens in reverse order to maintain correct positions
    table.sort(tokens, function(a, b)
        if a.line ~= b.line then
            return a.line > b.line
        end
        return a.start_col > b.start_col
    end)

    for _, token in ipairs(tokens) do
        if token.hebrew_translation and token.type ~= "string" and token.type ~= "comment" then
            local lines = vim.split(result, "\n")
            local line = lines[token.line + 1]

            local before = line:sub(1, token.start_col)
            local after = line:sub(token.end_col + 1)

            lines[token.line + 1] = before .. token.hebrew_translation .. after
            result = table.concat(lines, "\n")
        end
    end

    return result
end

local function translate_code_to_english(code)
    local lines = vim.split(code, "\n")

    for line_num, line in ipairs(lines) do
        local translated_line = line

        -- Skip strings and comments
        local skip_positions = {}
        
        for quote in line:gmatch(['(["\'])(.-)%1']) do
            local start_pos = line:find(quote, 1, true)
            if start_pos then
                local end_pos = start_pos + #quote - 1
                for i = start_pos, end_pos do
                    skip_positions[i] = true
                end
            end
        end
        
        local comment_start = line:find("#")
        if comment_start then
            for i = comment_start, #line do
                skip_positions[i] = true
            end
        end

        -- Translate Hebrew keywords to English
        for hebrew_keyword, _ in pairs(hebrew_map.python_keywords) do
            local pattern = "\\b" .. hebrew_keyword .. "\\b"
            for match in line:gmatch(pattern) do
                local start_pos = line:find(match, 1, true)
                if start_pos and not skip_positions[start_pos] then
                    local english_translation = translate_to_english(hebrew_keyword)
                    if english_translation then
                        local before = translated_line:sub(1, start_pos - 1)
                        local after = translated_line:sub(start_pos + #hebrew_keyword)
                        translated_line = before .. english_translation .. after
                    end
                end
            end
        end

        lines[line_num] = translated_line
    end

    return table.concat(lines, "\n")
end

-- Debounced translation
local function debounced_translate(code)
    if timer then
        vim.loop.timer_stop(timer)
    end

    if code == last_code then
        return
    end

    last_code = code

    timer = vim.loop.new_timer()
    timer:start(config.debounce_delay, 0, vim.schedule_wrap(function()
        if config.enabled then
            update_decorations()
        end
    end))
end

-- Decoration management
local function clear_decorations()
    local bufnr = vim.api.nvim_get_current_buf()
    if namespace then
        vim.api.nvim_buf_clear_namespace(bufnr, namespace, 0, -1)
    end
    extmarks = {}
end

local function update_decorations()
    if not config.enabled then
        return
    end

    local bufnr = vim.api.nvim_get_current_buf()
    local code = table.concat(vim.api.nvim_buf_get_lines(bufnr, 0, -1, false), "\n")
    local tokens = parse_python_code(code)

    clear_decorations()

    for _, token in ipairs(tokens) do
        if token.hebrew_translation and token.type ~= "string" and token.type ~= "comment" then
            local opts = {
                virt_text = {{token.hebrew_translation, "HebrewKeyword"}},
                virt_text_pos = "overlay",
                hl_mode = "combine",
            }

            local mark_id = vim.api.nvim_buf_set_extmark(bufnr, namespace, token.line, token.start_col, opts)
            table.insert(extmarks, mark_id)
        end
    end
end

-- Public API
function M.setup(user_config)
    config = vim.tbl_extend("force", config, user_config or {})

    -- Create namespace
    namespace = vim.api.nvim_create_namespace("hebrew_python_lens")

    -- Set up highlight group
    vim.api.nvim_set_hl(0, "HebrewKeyword", {
        fg = "#ffffff",
        bold = true,
    })

    -- Set up autocommands
    vim.api.nvim_create_autocmd({"BufEnter", "BufWinEnter"}, {
        pattern = "*.py",
        callback = function()
            if config.enabled then
                update_decorations()
            end
        end,
    })

    vim.api.nvim_create_autocmd({"TextChanged", "TextChangedI"}, {
        pattern = "*.py",
        callback = function()
            if config.enabled then
                local bufnr = vim.api.nvim_get_current_buf()
                local code = table.concat(vim.api.nvim_buf_get_lines(bufnr, 0, -1, false), "\n")
                debounced_translate(code)
            end
        end,
    })

    -- Set up commands
    vim.api.nvim_create_user_command("HebrewPythonLensToggle", function()
        M.toggle()
    end, {})

    vim.api.nvim_create_user_command("HebrewPythonLensTranslateToHebrew", function()
        M.translate_to_hebrew()
    end, {})

    vim.api.nvim_create_user_command("HebrewPythonLensTranslateToEnglish", function()
        M.translate_to_english()
    end, {})
end

function M.toggle()
    config.enabled = not config.enabled
    vim.notify("Hebrew Python Lens is now " .. (config.enabled and "enabled" or "disabled"))

    if config.enabled then
        update_decorations()
    else
        clear_decorations()
    end
end

function M.translate_to_hebrew()
    local bufnr = vim.api.nvim_get_current_buf()
    local code = table.concat(vim.api.nvim_buf_get_lines(bufnr, 0, -1, false), "\n")
    local hebrew_code = translate_code_to_hebrew(code)

    -- Create new buffer with translated code
    vim.api.nvim_command("vnew")
    local new_bufnr = vim.api.nvim_get_current_buf()
    vim.api.nvim_buf_set_lines(new_bufnr, 0, -1, false, vim.split(hebrew_code, "\n"))
    vim.api.nvim_buf_set_option(new_bufnr, "filetype", "python")
end

function M.translate_to_english()
    local bufnr = vim.api.nvim_get_current_buf()
    local code = table.concat(vim.api.nvim_buf_get_lines(bufnr, 0, -1, false), "\n")
    local english_code = translate_code_to_english(code)

    -- Create new buffer with translated code
    vim.api.nvim_command("vnew")
    local new_bufnr = vim.api.nvim_get_current_buf()
    vim.api.nvim_buf_set_lines(new_bufnr, 0, -1, false, vim.split(english_code, "\n"))
    vim.api.nvim_buf_set_option(new_bufnr, "filetype", "python")
end

function M.is_enabled()
    return config.enabled
end

return M