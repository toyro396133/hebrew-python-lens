#!/usr/bin/env node
/**
 * check_placeholders.js — scan the repo for leftover release placeholders.
 *
 * Before releasing, every placeholder in RELEASE_CHECKLIST.md must be replaced.
 * This script greps all tracked files for known placeholder patterns and prints
 * a report. It exits non-zero when placeholders are found, so it can be wired
 * into CI (release.yml) as a pre-publish guard.
 *
 * Usage:
 *   node scripts/check_placeholders.js          # scan + fail on any match
 *   node scripts/check_placeholders.js --json   # machine-readable report
 */

const { execSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");

// Placeholder patterns that MUST be gone before release.
// NOTE: these literal strings also appear inside THIS file's pattern list and
// inside RELEASE_CHECKLIST.md (as documentation of the current values). Both
// files are therefore excluded from the scan below — otherwise the guard would
// always fail, even on a clean repo.
const PLACEHOLDERS = [
  { pattern: /your-publisher-name/g, label: "publisher name" },
  { pattern: /yourusername/g, label: "GitHub repo owner (no dash)" },
  { pattern: /your-username/g, label: "GitHub repo owner (with dash)" },
  { pattern: /Your Name/g, label: "author name" },
];

// Files that intentionally contain placeholder literals (this script's own
// pattern definitions + the release checklist that documents current values).
const EXCLUDED_FILES = new Set([
  "scripts/check_placeholders.js",
  "RELEASE_CHECKLIST.md",
]);

// Soft patterns — informational only, do NOT fail the build (e.g. real Vercel
// URLs the owner may legitimately use).
const SOFT = [
  {
    pattern: /hebrew-python-lens\.vercel\.app/g,
    label: "Vercel deployment URL (verify it is real)",
  },
];

function getTrackedFiles() {
  try {
    const out = execSync("git ls-files", { cwd: ROOT, encoding: "utf8" });
    return out
      .split("\n")
      .filter(Boolean)
      .filter((f) => {
        // Skip generated/build artifacts & lockfiles
        if (f.includes("node_modules")) return false;
        if (f.startsWith("packages/web/dist/")) return false;
        if (f.includes("playwright-report")) return false;
        if (f.endsWith("pnpm-lock.yaml")) return false;
        if (f.startsWith(".freebuff/")) return false;
        if (EXCLUDED_FILES.has(f)) return false;
        return true;
      });
  } catch {
    // Not a git repo — fall back to a broad walk.
    const all = [];
    const walk = (dir) => {
      for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        if (
          e.name === "node_modules" ||
          e.name === ".git" ||
          e.name === "dist" ||
          e.name === "playwright-report"
        )
          continue;
        const p = path.join(dir, e.name);
        if (e.isDirectory()) walk(p);
        else {
          const rel = path.relative(ROOT, p).replace(/\\/g, "/");
          if (!EXCLUDED_FILES.has(rel)) all.push(rel);
        }
      }
    };
    walk(ROOT);
    return all;
  }
}

function scan() {
  const files = getTrackedFiles();
  const hardHits = []; // { file, line, label, match }
  const softHits = [];

  for (const file of files) {
    const abs = path.join(ROOT, file);
    let content;
    try {
      content = fs.readFileSync(abs, "utf8");
    } catch {
      continue;
    }
    const lines = content.split("\n");
    for (let i = 0; i < lines.length; i++) {
      for (const p of PLACEHOLDERS) {
        p.pattern.lastIndex = 0;
        if (p.pattern.test(lines[i])) {
          hardHits.push({
            file,
            line: i + 1,
            label: p.label,
            match: lines[i].trim().slice(0, 100),
          });
        }
      }
      for (const p of SOFT) {
        p.pattern.lastIndex = 0;
        if (p.pattern.test(lines[i])) {
          softHits.push({
            file,
            line: i + 1,
            label: p.label,
            match: lines[i].trim().slice(0, 100),
          });
        }
      }
    }
  }

  // Dedupe by file:line:label
  const dedupe = (arr) => {
    const seen = new Set();
    return arr.filter((h) => {
      const key = `${h.file}:${h.line}:${h.label}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  };

  return { hard: dedupe(hardHits), soft: dedupe(softHits) };
}

function main() {
  const { hard, soft } = scan();
  const json = process.argv.includes("--json");

  if (json) {
    console.log(JSON.stringify({ placeholders: hard, soft }, null, 2));
  } else {
    if (hard.length > 0) {
      console.log("❌ Found release placeholders that must be replaced:\n");
      for (const h of hard) {
        console.log(`  ${h.file}:${h.line}  [${h.label}]`);
        console.log(`      ${h.match}`);
      }
      console.log("\nSee RELEASE_CHECKLIST.md for the replacement values.");
    } else {
      console.log("✅ No release placeholders found.");
    }

    if (soft.length > 0) {
      console.log("\n⚠️  Informational (verify only):");
      for (const h of soft) {
        console.log(`  ${h.file}:${h.line}  [${h.label}]`);
      }
    }
  }

  process.exit(hard.length > 0 ? 1 : 0);
}

main();
