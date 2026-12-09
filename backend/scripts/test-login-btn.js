const fs = require('fs');
const path = require('path');

const indexHtml = fs.readFileSync(path.resolve(__dirname, '../../../rental-management-frontend-main/index.html'), 'utf8');
const css = fs.readFileSync(path.resolve(__dirname, '../../../rental-management-frontend-main/css/index.css'), 'utf8');

console.log('=== VERIFY LOG IN BUTTON ===');
const hasCleanLoginText = indexHtml.includes('id="navbar-login-btn" title="Log in to Rentique">Log in</a>');
console.log('1. index.html has pure "Log in" without key emoji:', hasCleanLoginText ? 'PASS' : 'FAIL');

const hasGlassStyles = css.includes('#navbar-login-btn') && css.includes('backdrop-filter: blur(8px)') && css.includes('transform: translateY(-1px)');
console.log('2. CSS has attractive glassmorphic styling and hover lift:', hasGlassStyles ? 'PASS' : 'FAIL');

if (hasCleanLoginText && hasGlassStyles) {
  console.log('\n🎉 ALL CHECKS PASSED!');
  process.exit(0);
} else {
  console.error('\n❌ Checks failed.');
  process.exit(1);
}
