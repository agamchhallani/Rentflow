const fs = require('fs');
const path = require('path');

const loginPath = path.resolve(__dirname, '../../../rental-management-frontend-main/login.html');
const loginHtml = fs.readFileSync(loginPath, 'utf8');

console.log('=== LOGIN HTML VERIFICATION ===');

// 1. Check role-pill-switch exists
const hasPillSwitch = loginHtml.includes('class="role-pill-switch"');
console.log('1. Has role-pill-switch:', hasPillSwitch ? 'PASS' : 'FAIL');

// 2. Check role-pill-btn exists
const hasPillBtn = loginHtml.includes('class="role-pill-btn active"');
console.log('2. Has role-pill-btn active:', hasPillBtn ? 'PASS' : 'FAIL');

// 3. Check CSS for .role-pill-switch is outside .auth-success-banner
const hasProperCss = loginHtml.includes('}\n        .role-pill-switch {') || loginHtml.includes('}\r\n        .role-pill-switch {');
console.log('3. CSS syntax fixed (closing brace on auth-success-banner):', hasProperCss ? 'PASS' : 'FAIL');

// 4. Check gold gradient active state
const hasGoldGradient = loginHtml.includes('--gold-gradient');
console.log('4. Gold gradient styling applied:', hasGoldGradient ? 'PASS' : 'FAIL');

// 5. Check role switch functionality in script
const hasSelectRole = loginHtml.includes('function selectRole(role)');
console.log('5. Role selection handler present:', hasSelectRole ? 'PASS' : 'FAIL');

if (hasPillSwitch && hasPillBtn && hasProperCss && hasGoldGradient && hasSelectRole) {
  console.log('\n🎉 ALL LOGIN PILL SWITCH CHECKS PASSED!');
  process.exit(0);
} else {
  console.error('\n❌ Verification failed.');
  process.exit(1);
}
