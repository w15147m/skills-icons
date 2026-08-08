// Run this once (locally, with Node) whenever you add/remove/rename icon files.
// It writes icons/manifest.json, which is the only thing src/index.js needs
// to know what's inside the icons/ folder at runtime.
//
// Usage:  node scripts/generate-manifest.js

const fs = require('fs');
const path = require('path');

const iconsDir = path.join(__dirname, '..', 'icons');

const files = fs
  .readdirSync(iconsDir)
  .filter(f => f.toLowerCase().endsWith('.svg'));

fs.writeFileSync(
  path.join(iconsDir, 'manifest.json'),
  JSON.stringify(files, null, 2)
);

console.log(`Wrote manifest.json with ${files.length} icons.`);