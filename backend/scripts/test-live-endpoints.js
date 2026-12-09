const http = require('http');

function post(path, body) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(body);
    const req = http.request({
      hostname: '127.0.0.1',
      port: 5000,
      path,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(data)
      }
    }, (res) => {
      let resBody = '';
      res.on('data', chunk => resBody += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(resBody) });
        } catch {
          resolve({ status: res.statusCode, raw: resBody });
        }
      });
    });
    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

function get(path) {
  return new Promise((resolve, reject) => {
    const req = http.request({
      hostname: '127.0.0.1',
      port: 5000,
      path,
      method: 'GET'
    }, (res) => {
      let resBody = '';
      res.on('data', chunk => resBody += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(resBody) });
        } catch {
          resolve({ status: res.statusCode, raw: resBody });
        }
      });
    });
    req.on('error', reject);
    req.end();
  });
}

async function run() {
  console.log('Testing Health Check...');
  const health = await get('/api/health');
  console.log('Health:', health.status, health.data);

  console.log('\nTesting Live Send OTP to test@rentique.com...');
  const sendRes = await post('/api/auth/send-otp', { identifier: 'test@rentique.com' });
  console.log('Send OTP Status:', sendRes.status);
  console.log('Send OTP Response:', JSON.stringify(sendRes.data, null, 2));

  if (sendRes.data && sendRes.data.mockDelivery) {
    const code = sendRes.data.mockDelivery;
    console.log(`\nVerifying OTP with code [${code}]...`);
    const verifyRes = await post('/api/auth/verify-otp', {
      identifier: 'test@rentique.com',
      otp: code
    });
    console.log('Verify Status:', verifyRes.status);
    console.log('Verify Response:', JSON.stringify(verifyRes.data, null, 2));
  }
}

run().catch(console.error);
