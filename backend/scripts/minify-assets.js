const path = require('path');
const { buildMinifiedAssets } = require('../services/assetMinifier');

const frontendPath = path.resolve(__dirname, '../../frontend');
const stats = buildMinifiedAssets({ frontendPath, force: true });

console.log(
  `✨ Minified ${stats.cssCount} CSS + ${stats.jsCount} JS files -> frontend/dist/ (${(stats.bytesBefore / 1024).toFixed(1)} KB -> ${(stats.bytesAfter / 1024).toFixed(1)} KB, saved ${stats.savedPct}%${stats.fallbackCount ? `, fallbacks: ${stats.fallbackCount}` : ''})`
);
