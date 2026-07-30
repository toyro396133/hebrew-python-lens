const fs = require('fs');
const path = require('path');

const dictionaryPath = path.join(__dirname, '../packages/core/src/hebrew_map.json');

function validateDictionary() {
    console.log('Validating Hebrew dictionary...');
    
    try {
        const dictionary = JSON.parse(fs.readFileSync(dictionaryPath, 'utf8'));
        
        // Check required sections
        const requiredSections = ['python_keywords', 'builtin_functions', 'operators'];
        for (const section of requiredSections) {
            if (!dictionary[section]) {
                console.error(`❌ Missing required section: ${section}`);
                process.exit(1);
            }
            console.log(`✓ Found section: ${section}`);
        }
        
        // Check for empty sections
        for (const section of requiredSections) {
            if (Object.keys(dictionary[section]).length === 0) {
                console.error(`❌ Section ${section} is empty`);
                process.exit(1);
            }
            console.log(`✓ Section ${section} has ${Object.keys(dictionary[section]).length} entries`);
        }
        
        // Check for duplicate Hebrew translations
        const allHebrewTranslations = new Set();
        const duplicates = [];
        
        for (const section of requiredSections) {
            for (const [english, hebrew] of Object.entries(dictionary[section])) {
                if (allHebrewTranslations.has(hebrew)) {
                    duplicates.push({ english, hebrew, section });
                }
                allHebrewTranslations.add(hebrew);
            }
        }
        
        if (duplicates.length > 0) {
            console.error('❌ Found duplicate Hebrew translations:');
            duplicates.forEach(dup => {
                console.error(`  - "${dup.hebrew}" appears multiple times (e.g., "${dup.english}" in ${dup.section})`);
            });
            process.exit(1);
        }
        console.log('✓ No duplicate Hebrew translations found');
        
        // Check for empty values
        for (const section of requiredSections) {
            for (const [english, hebrew] of Object.entries(dictionary[section])) {
                if (!hebrew || hebrew.trim() === '') {
                    console.error(`❌ Empty Hebrew translation for: ${english} in ${section}`);
                    process.exit(1);
                }
            }
        }
        console.log('✓ No empty Hebrew translations found');
        
        // Check for valid JSON structure
        for (const section of requiredSections) {
            for (const [english, hebrew] of Object.entries(dictionary[section])) {
                if (typeof english !== 'string' || typeof hebrew !== 'string') {
                    console.error(`❌ Invalid types in ${section}: ${english} -> ${hebrew}`);
                    process.exit(1);
                }
            }
        }
        console.log('✓ All dictionary entries have valid types');
        
        console.log('\n✅ Dictionary validation passed!');
        process.exit(0);
        
    } catch (error) {
        console.error('❌ Error validating dictionary:', error.message);
        process.exit(1);
    }
}

validateDictionary();