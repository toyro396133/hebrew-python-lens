#!/usr/bin/env node
/**
 * report_translation_quality.js
 *
 * Generates a quality report for every translation in
 * packages/core/src/module_translations.json, splitting the 298 entries into:
 *
 *   A. כתוב ידנית (hand-written)  — all 194 PUBLIC modules. Origin: the
 *      original 85 entries plus a hand-authored Hebrew map for every public
 *      stdlib module. These are semantic, verified Hebrew translations.
 *
 *   B. נוצר אוטומטית (auto-generated) — all 104 INTERNAL (_-prefixed)
 *      modules, produced by the dictionary generator. Split further into:
 *        B1. תרגום סמנטי  — real Hebrew words (STEM map), acceptable quality.
 *        B2. תעתיק פונטי  — letter-by-letter phonetic rendering of the English
 *            name. LOWEST quality — flagged for human review (many contain
 *            transcription artifacts such as doubled letters).
 *        B3. ראשי תיבות   — Latin acronym/digits preserved (SHA1, BZ2, …).
 *            Appropriate for technical acronyms; not flagged.
 *
 * Output: TRANSLATION_QUALITY_REPORT.md at the repo root + console summary.
 * Exit code 0 unless the report cannot be written.
 *
 * Usage: node scripts/report_translation_quality.js [--json]
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const DICT_PATH = path.join(ROOT, "packages/core/src/module_translations.json");
const OUT_PATH = path.join(ROOT, "TRANSLATION_QUALITY_REPORT.md");

const dict = JSON.parse(fs.readFileSync(DICT_PATH, "utf8"));

/* ── Phoneme table: Hebrew letter → English letters it could transliterate ── */
const HE_COMPAT = {
  א: ["a", "e", "o", "i", "u"],
  ב: ["b", "v", "w"],
  ג: ["g", "j", "c"],
  ד: ["d"],
  ה: ["h", "a", "e", "o"],
  ו: ["o", "u", "v", "w", "i"],
  ז: ["z"],
  ח: ["h", "ch", "c"],
  ט: ["t"],
  י: ["i", "y", "e", "a"],
  כ: ["k", "c", "ch"],
  ך: ["k", "c", "ch"],
  ל: ["l"],
  מ: ["m"],
  ם: ["m"],
  נ: ["n"],
  ן: ["n"],
  ס: ["s", "c", "x", "z"],
  ע: ["a", "e", "o"],
  פ: ["p", "f"],
  ף: ["p", "f"],
  צ: ["ts", "z", "c", "s"],
  ץ: ["ts", "z", "c", "s"],
  ק: ["k", "q", "c", "x"],
  ר: ["r"],
  ש: ["sh", "s", "c"],
  ת: ["t", "th"],
};

const EN_TO_HE = {};
for (const [he, ens] of Object.entries(HE_COMPAT)) {
  for (const en of ens) (EN_TO_HE[en] = EN_TO_HE[en] || new Set()).add(he);
}
EN_TO_HE["x"] = new Set(["ק", "ס"]);

/**
 * How well does the Hebrew value read as a letter-by-letter phonetic
 * rendering of the English module name? Returns 0..1 (aligned fraction).
 */
function transliterationScore(enRaw, heRaw) {
  const en = enRaw.toLowerCase().replace(/[^a-z]/g, "");
  const he = heRaw.replace(/[^אבגדהוזחטיכלמנסעפצקרשת םןךףץ]/g, "");
  if (!en || !he) return 0;
  const n = en.length;
  const h = he.length;
  const dp = Array.from({ length: n + 1 }, () => new Array(h + 1).fill(-1));
  dp[0][0] = 0;
  for (let i = 0; i <= n; i++) {
    for (let j = 0; j <= h; j++) {
      if (dp[i][j] < 0) continue;
      if (i < n) dp[i + 1][j] = Math.max(dp[i + 1][j], dp[i][j]);
      if (i < n && j < h) {
        if ((EN_TO_HE[en[i]] || new Set()).has(he[j])) {
          dp[i + 1][j + 1] = Math.max(dp[i + 1][j + 1], dp[i][j] + 1);
        }
        if (en[i] === "x" && he[j] === "ק" && j + 1 < h && he[j + 1] === "ס") {
          dp[i + 1][j + 2] = Math.max(dp[i + 1][j + 2], dp[i][j] + 2);
        }
      }
    }
  }
  let best = 0;
  for (let j = 0; j <= h; j++) best = Math.max(best, dp[n][j]);
  return best / Math.max(h, n);
}

/**
 * Legitimate Hebrew words (or standard loanwords) that the phoneme detector
 * would mistake for transliterations — these ARE correct translations.
 */
const HEBREW_LOANWORDS = new Set([
  "בסיס",
  "פרופיל",
  "פלטפורמה",
  "קוד",
  "סטטיסטיקה",
  "פרוקסי",
]);

const stripPrefix = (s) => s.replace(/^_+/, "");

/**
 * Classify one entry.
 * Returns { bucket, sub } where bucket ∈ {hand, auto} and
 * sub ∈ {semantic, translit, acronym} for auto entries.
 */
function classify(key, value) {
  const en = stripPrefix(key);
  const he = stripPrefix(value);
  const score = transliterationScore(en, he);
  const hasLatin = /[A-Za-z0-9]/.test(he);
  const ratio =
    he.replace(/[^אבגדהוזחטיכלמנסעפצקרשת םןךףץ]/g, "").length /
    Math.max(1, en.length);

  if (!key.startsWith("_")) {
    return { bucket: "hand", sub: "hand" };
  }
  // Internal (_-prefixed) modules — all auto-generated.
  const isTranslit = score >= 0.72 && ratio <= 1.7 && !HEBREW_LOANWORDS.has(he);
  if (isTranslit) return { bucket: "auto", sub: "translit" };
  if (hasLatin) return { bucket: "auto", sub: "acronym" };
  return { bucket: "auto", sub: "semantic" };
}

const entries = Object.keys(dict)
  .sort()
  .map((k) => ({ key: k, value: dict[k], ...classify(k, dict[k]) }));

const counts = { hand: 0, translit: 0, acronym: 0, semantic: 0 };
for (const e of entries) {
  if (e.bucket === "hand") counts.hand++;
  else counts[e.sub]++;
}

/* ── Build the Markdown report ── */
const L = [];
const push = (s = "") => L.push(s);

push("# דוח איכות התרגומים — Hebrew Python Lens");
push();
push(
  `> נוצר אוטומטית על ידי \`node scripts/report_translation_quality.js\` — להרצה מחדש אחרי שינוי המילון.`,
);
push();
push(
  `סה"כ **${entries.length}** מודולים במילון (\`packages/core/src/module_translations.json\`).`,
);
push();

/* Summary table */
push("## סיכום");
push();
push("| קטגוריה | כמות | הסבר |");
push("| --- | ---: | --- |");
push(
  `| ✍️ כתוב ידנית (מודולים ציבוריים) | ${counts.hand} | תרגום עברי סמנטי, נכתב ונבדק ידנית |`,
);
push(
  `| 🤖 אוטומטי — תרגום סמנטי | ${counts.semantic} | מודולים פנימיים (\`_\`) שקיבלו תרגום עברי תקין |`,
);
push(
  `| 🤖 אוטומטי — ראשי תיבות | ${counts.acronym} | אקרונים/מספרים לטיניים נשמרו (מתאים למונחים טכניים) |`,
);
push(
  `| ⚠️ אוטומטי — **תעתיק פונטי** | ${counts.translit} | תעתיק אות-אות מהשם האנגלי — **דורש בדיקה אנושית** |`,
);
push();

/* ⚠️ Transliterations needing review */
push("## ⚠️ תעתיקים פונטיים — דורשים בדיקה");
push();
push(
  "אלה מודולים פנימיים שהמחולל תעתק אות-אות מהשם האנגלי במקום לתרגם. " +
    "התעתיקים לרוב אינם קריאים או מכילים שגיאות — מומלץ להחליפם בתרגום עברי.",
);
push();
push("| מודול | תרגום נוכחי | דוגמה לתרגום מוצע |");
push("| --- | --- | --- |");
const SUGGESTIONS = {
  _abc: "_מחלקות_בסיס_מופשטות",
  _aix_support: "_תמיכת_AIX",
  _android_support: "_תמיכת_אנדרואיד",
  _apple_support: "_תמיכת_אפל",
  _ast_unparse: "_ביטול_ניתוח_תחביר",
  _blake2: "_BLAKE2",
  _codecs_cn: "_מקודדי_סין",
  _codecs_hk: "_מקודדי_הונג_קונג",
  _codecs_iso2022: "_מקודדי_ISO2022",
  _codecs_jp: "_מקודדי_יפן",
  _codecs_kr: "_מקודדי_קוריאה",
  _codecs_tw: "_מקודדי_טייוואן",
  _collections_abc: "_מחלקות_בסיס_מופשטות",
  _curses_panel: "_לוח_מסך_מסוף",
  _ios_support: "_תמיכת_iOS",
  _opcode_metadata: "_מטא_נתוני_קוד_פעולה",
  _osx_support: "_תמיכת_macOS",
  __future__: "_עתיד",
};
for (const e of entries) {
  if (e.sub === "translit") {
    const suggested = SUGGESTIONS[e.key] || "—";
    push(`| \`${e.key}\` | \`${e.value}\` | \`${suggested}\` |`);
  }
}
push();

/* B1 semantic auto-generated */
push("## 🤖 אוטומטי — תרגום סמנטי (מודולים פנימיים)");
push();
push("המודולים הפנימיים הבאים קיבלו תרגום עברי תקין מהמפה הסמנטית:");
push();
for (const e of entries.filter((x) => x.sub === "semantic")) {
  push(`- \`${e.key}\` → \`${e.value}\``);
}
push();

/* B3 acronym */
push("## 🤖 אוטומטי — ראשי תיבות שמורים");
push();
push(
  "מודולים פנימיים שהאקרונים/המספרים הלטיניים שלהם נשמרו — מתאים למונחים טכניים:",
);
push();
for (const e of entries.filter((x) => x.sub === "acronym")) {
  push(`- \`${e.key}\` → \`${e.value}\``);
}
push();

/* Hand-written public */
push("## ✍️ כתוב ידנית — מודולים ציבוריים");
push();
push("כל 194 המודולים הציבוריים תורגמו ידנית לעברית סמנטית:");
push();
const hand = entries.filter((x) => x.bucket === "hand");
for (const e of hand) {
  push(`- \`${e.key}\` → \`${e.value}\``);
}
push();

/* Footer */
push("---");
push();
push("### הגדרות");
push();
push(
  "- **כתוב ידנית** — תרגום סמנטי בעברית של מודול ציבורי, נכתב ואומת ידנית.",
);
push(
  "- **תרגום סמנטי (אוטומטי)** — מודול פנימי שקיבל תרגום עברי תקין מהמפה הסמנטית של המחולל.",
);
push(
  "- **ראשי תיבות** — מודול פנימי ששמר את האקרונים הלטיניים (מתאים ל־\`_SHA1\`, \`_BZ2\` וכדומה).",
);
push(
  "- **תעתיק פונטי** — מודול פנימי שתורגם אות-אות מהשם האנגלי. איכות נמוכה, דורש בדיקה.",
);
push();
push(
  "_הסיווג מתבסס על אלגוריתם התאמה פונמית + רשימת חריגים של מילות שאילה תקניות._",
);

fs.writeFileSync(OUT_PATH, L.join("\n"), "utf8");

/* ── Console summary ── */
const summary = {
  total: entries.length,
  hand: counts.hand,
  autoSemantic: counts.semantic,
  autoAcronym: counts.acronym,
  autoTranslit: counts.translit,
  needsReview: entries.filter((x) => x.sub === "translit").map((x) => x.key),
  report: path.relative(ROOT, OUT_PATH),
};

if (process.argv.includes("--json")) {
  console.log(JSON.stringify(summary, null, 2));
} else {
  console.log(`Total entries: ${summary.total}`);
  console.log(`  ✍️ Hand-written (public):  ${summary.hand}`);
  console.log(`  🤖 Auto semantic:          ${summary.autoSemantic}`);
  console.log(`  🤖 Auto acronym:           ${summary.autoAcronym}`);
  console.log(`  ⚠️  Auto transliteration:   ${summary.autoTranslit}`);
  console.log(`Needs review (${summary.autoTranslit}):`);
  for (const k of summary.needsReview) console.log(`    - ${k} -> ${dict[k]}`);
  console.log(`Report written to ${summary.report}`);
}
