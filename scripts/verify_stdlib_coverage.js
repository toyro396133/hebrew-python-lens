#!/usr/bin/env node
/**
 * verify_stdlib_coverage.js — verify module_translations.json covers 100% of
 * the Python standard library (sys.stdlib_module_names).
 *
 * The dictionary must contain an entry for every module a user could `import`,
 * so a fresh Python install can never produce an untranslatable module name.
 * This script is the CI guard for that invariant.
 *
 * Usage:
 *   node scripts/verify_stdlib_coverage.js          # human-readable + exit 0/1
 *   node scripts/verify_stdlib_coverage.js --json   # machine-readable report
 *
 * Exit codes:
 *   0 — every stdlib module has a translation
 *   1 — one or more stdlib modules are missing (or Python is unavailable)
 */

const { execSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const DICT = path.join(ROOT, "packages/core/src/module_translations.json");

const json = process.argv.includes("--json");

function getStdlibModules() {
  // Try `python3` first (GitHub Actions ubuntu-latest ships python3, not python),
  // then `python`, and finally fall back to a pinned snapshot for Node-only jobs.
  const candidates = [
    "python3 -c \"import sys; print('\\n'.join(sorted(sys.stdlib_module_names)))\"",
    "python -c \"import sys; print('\\n'.join(sorted(sys.stdlib_module_names)))\"",
  ];
  for (const cmd of candidates) {
    try {
      const out = execSync(cmd, {
        encoding: "utf8",
        stdio: ["ignore", "pipe", "ignore"],
      });
      return out
        .split("\n")
        .map((s) => s.replace(/\r$/, "").trim())
        .filter(Boolean);
    } catch {
      // Try next candidate
    }
  }
  // Fallback: pinned snapshot (keep in sync with CPython 3.13).
  const snapshot = path.join(__dirname, "stdlib_modules_snapshot.txt");
  if (fs.existsSync(snapshot)) {
    return fs
      .readFileSync(snapshot, "utf8")
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
  }
  throw new Error(
    "Python is unavailable and no snapshot found at scripts/stdlib_modules_snapshot.txt",
  );
}

function main() {
  let stdlib;
  try {
    stdlib = getStdlibModules();
  } catch (err) {
    if (json) {
      console.log(JSON.stringify({ error: err.message, coverage: 0 }, null, 2));
    } else {
      console.error(`❌ ${err.message}`);
    }
    process.exit(1);
  }

  const dict = JSON.parse(fs.readFileSync(DICT, "utf8"));
  const missing = stdlib.filter((m) => !(m in dict));
  const coverage = ((stdlib.length - missing.length) / stdlib.length) * 100;
  const publicMissing = missing.filter((m) => !m.startsWith("_"));
  const internalMissing = missing.filter((m) => m.startsWith("_"));

  if (json) {
    console.log(
      JSON.stringify(
        {
          stdlibModules: stdlib.length,
          translatedModules: Object.keys(dict).length,
          coveragePercent: Number(coverage.toFixed(1)),
          missing,
          publicMissing,
          internalMissing,
          ok: missing.length === 0,
        },
        null,
        2,
      ),
    );
  } else {
    console.log(`Python stdlib modules:  ${stdlib.length}`);
    console.log(`Dictionary entries:     ${Object.keys(dict).length}`);
    console.log(`Coverage:               ${coverage.toFixed(1)}%`);
    if (missing.length === 0) {
      console.log("✅ All stdlib modules are translated.");
    } else {
      console.log(`\n❌ Missing ${missing.length} stdlib modules:`);
      if (publicMissing.length)
        console.log(`  PUBLIC (must fix): ${publicMissing.join(", ")}`);
      if (internalMissing.length)
        console.log(`  internal (_*):     ${internalMissing.join(", ")}`);
    }
  }

  process.exit(missing.length === 0 ? 0 : 1);
}

main();
