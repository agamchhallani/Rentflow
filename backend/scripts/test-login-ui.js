const fs = require('fs');
const path = require('path');

const loginPath = path.resolve(__dirname, '../../frontend/html/auth/login.html');
const loginCssPath = path.resolve(__dirname, '../../frontend/css/auth/login.css');
const loginJsPath = path.resolve(__dirname, '../../frontend/js/auth/login.js');
const loginHtml = fs.readFileSync(loginPath, 'utf8');
const loginCss = fs.existsSync(loginCssPath) ? fs.readFileSync(loginCssPath, 'utf8') : loginHtml;
const loginJs = fs.existsSync(loginJsPath) ? fs.readFileSync(loginJsPath, 'utf8') : loginHtml;

console.log('=== LOGIN HTML VERIFICATION ===');

// 1. Check role-pill-switch exists
const hasPillSwitch = loginHtml.includes('class="role-pill-switch"');
console.log('1. Has role-pill-switch:', hasPillSwitch ? 'PASS' : 'FAIL');

// 2. Check role-pill-btn exists
const hasPillBtn = loginHtml.includes('class="role-pill-btn active"');
console.log('2. Has role-pill-btn active:', hasPillBtn ? 'PASS' : 'FAIL');

// 3. Check CSS for .role-pill-switch exists cleanly in login CSS
const hasProperCss = loginCss.includes('.role-pill-switch {');
console.log('3. CSS for .role-pill-switch loaded:', hasProperCss ? 'PASS' : 'FAIL');

// 4. Check gold gradient active state
const hasGoldGradient = loginCss.includes('--gold-gradient');
console.log('4. Gold gradient styling applied:', hasGoldGradient ? 'PASS' : 'FAIL');

// 5. Check role switch functionality in script
const hasSelectRole = loginJs.includes('function selectRole(role)');
console.log('5. Role selection handler present:', hasSelectRole ? 'PASS' : 'FAIL');

if (hasPillSwitch && hasPillBtn && hasProperCss && hasGoldGradient && hasSelectRole) {
  console.log('\n🎉 ALL LOGIN PILL SWITCH CHECKS PASSED!');
  process.exit(0);
} else {
  console.error('\n❌ Verification failed.');
  process.exit(1);
}
