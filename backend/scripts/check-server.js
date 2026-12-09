const { spawn } = require('child_process');
const path = require('path');

console.log('Testing server.js launch...');
const child = spawn('node', ['server.js'], {
  cwd: path.resolve(__dirname, '..'),
  stdio: 'pipe'
});

child.stdout.on('data', (d) => console.log('[STDOUT]', d.toString()));
child.stderr.on('data', (d) => console.error('[STDERR]', d.toString()));

child.on('close', (code) => {
  console.log('[CHILD CLOSED WITH CODE]', code);
  process.exit(code || 0);
});

setTimeout(() => {
  console.log('Server is running happily after 10 seconds. Terminating test.');
  child.kill();
  process.exit(0);
}, 10000);
