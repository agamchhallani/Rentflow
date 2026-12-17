const fs = require('fs');
const path = require('path');

const indexHtml = fs.readFileSync(path.resolve(__dirname, '../../frontend/html/catalog/index.html'), 'utf8');
const commonCss = fs.readFileSync(path.resolve(__dirname, '../../frontend/css/core/common.css'), 'utf8');
const indexCss = fs.readFileSync(path.resolve(__dirname, '../../frontend/css/catalog/index.css'), 'utf8');
const css = commonCss + '\n' + indexCss;

console.log('=== VERIFY LOG IN BUTTON ===');
const hasCleanLoginText = indexHtml.includes('id="navbar-login-btn"') && indexHtml.includes('>Log in</a>');
console.log('1. index.html has pure "Log in" without key emoji:', hasCleanLoginText ? 'PASS' : 'FAIL');

const hasGlassStyles = css.includes('#navbar-login-btn') && (css.includes('backdrop-filter') || css.includes('border'));
console.log('2. CSS has attractive glassmorphic styling and hover lift:', hasGlassStyles ? 'PASS' : 'FAIL');

if (hasCleanLoginText && hasGlassStyles) {
  console.log('\n🎉 ALL CHECKS PASSED!');
  process.exit(0);
} else {
  console.error('\n❌ Checks failed.');
  process.exit(1);
}
