#!/usr/bin/env node
/**
 * update_stdlib_snapshot.js — regenerate scripts/stdlib_modules_snapshot.txt
 * from the installed Python's sys.stdlib_module_names.
 *
 * The snapshot is the pinned fallback used by verify_stdlib_coverage.js when no
 * Python is available (e.g. Node-only CI jobs). Keep it in sync with the newest
 * CPython when its stdlib grows:
 *
 *   node scripts/update_stdlib_snapshot.js
 *
 * The snapshot is the UNION of every installed Python interpreter (python3,
 * python, …), so it never silently shrinks when a machine has both a 3.x and a
 * newer 3.y installed.
 *
 * Then run `node scripts/verify_stdlib_coverage.js` to confirm the dictionary
 * still covers 100% of the snapshot.
 */

const { execSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const SNAPSHOT = path.join(ROOT, "scripts/stdlib_modules_snapshot.txt");

function getStdlibModules() {
  const candidates = [
    "python3 -c \"import sys; print('\\n'.join(sorted(sys.stdlib_module_names)))\"",
    "python -c \"import sys; print('\\n'.join(sorted(sys.stdlib_module_names)))\"",
  ];
  const seen = new Set();
  for (const cmd of candidates) {
    try {
      const out = execSync(cmd, {
        encoding: "utf8",
        stdio: ["ignore", "pipe", "ignore"],
      });
      for (const line of out.split("\n")) {
        const m = line.replace(/\r$/, "").trim();
        if (m) seen.add(m);
      }
    } catch {
      // Try next candidate
    }
  }
  if (seen.size === 0) {
    throw new Error("Neither python3 nor python is available on this machine.");
  }
  return [...seen];
}

const modules = getStdlibModules();
fs.writeFileSync(SNAPSHOT, modules.sort().join("\n") + "\n");
console.log(`Wrote ${modules.length} modules to ${SNAPSHOT}`);
