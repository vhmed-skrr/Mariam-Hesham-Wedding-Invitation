/**
 * prepare-deploy.mjs  — Champagne Lace build script
 *
 * Copies ONLY the deployable surface into dist/:
 *   index.html, css/, js/, config/, assets/, vendor/
 *
 * Never copies: docs/, .claude/, _private-reference/, _originals/,
 *   scripts/, *.md, .git*, node_modules/, dist/
 *
 * Usage:  node scripts/prepare-deploy.mjs
 * No external dependencies required.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');

/** Directories and files that go into dist/ (allow-list) */
const ALLOW_DIRS = ['css', 'js', 'config', 'assets', 'vendor'];
const ALLOW_FILES = ['index.html'];

/** Patterns that must NEVER be copied (deny-list, as an extra safety net) */
const DENY_NAMES = new Set([
  'docs', '.claude', '_private-reference', '_originals',
  'scripts', 'node_modules', 'dist', '.git',
]);
const DENY_EXTENSIONS = new Set(['.md', '.gitignore', '.gitattributes', '.log']);

// ── helpers ───────────────────────────────────────────────────────────────────

function rmDir(dir) {
  if (fs.existsSync(dir)) fs.rmSync(dir, { recursive: true, force: true });
}

function copyDir(src, dest) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    if (DENY_NAMES.has(entry.name)) continue;
    if (DENY_EXTENSIONS.has(path.extname(entry.name).toLowerCase())) continue;
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDir(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

// ── main ─────────────────────────────────────────────────────────────────────

console.log('🏗  Champagne Lace — building dist/');

// 1. Wipe dist/
rmDir(DIST);
fs.mkdirSync(DIST, { recursive: true });
console.log('  ✓ dist/ cleared');

// 2. Copy allowed files
for (const file of ALLOW_FILES) {
  const src = path.join(ROOT, file);
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, path.join(DIST, file));
    console.log(`  ✓ ${file}`);
  } else {
    console.warn(`  ⚠  ${file} not found — skipping`);
  }
}

// 3. Copy allowed directories
for (const dir of ALLOW_DIRS) {
  const src = path.join(ROOT, dir);
  if (fs.existsSync(src)) {
    copyDir(src, path.join(DIST, dir));
    const count = fs.readdirSync(path.join(DIST, dir), { recursive: true })
      .filter(f => !fs.statSync(path.join(DIST, dir, f)).isDirectory()).length;
    console.log(`  ✓ ${dir}/  (${count} files)`);
  } else {
    console.warn(`  ⚠  ${dir}/ not found — skipping`);
  }
}

// 4. Verify no forbidden items leaked in
const forbidden = ['docs', '.claude', '_private-reference', '_originals', 'scripts', 'README.md', 'AGENTS.md'];
let leaked = false;
for (const f of forbidden) {
  if (fs.existsSync(path.join(DIST, f))) {
    console.error(`  ✖  LEAK: ${f} found in dist/ — build failed`);
    leaked = true;
  }
}

if (leaked) {
  process.exit(1);
}

console.log('\n✅ dist/ built successfully — ready to deploy\n');

// 5. Print manifest
console.log('dist/ contents:');
function printTree(dir, prefix = '') {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const e of entries) {
    console.log(`${prefix}${e.isDirectory() ? '📁' : '📄'} ${e.name}`);
  }
}
printTree(DIST);
