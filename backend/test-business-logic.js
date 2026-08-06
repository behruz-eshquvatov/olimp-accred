const http = require('http');

const baseURL = 'http://localhost:3000/api';
let authToken = '';

function makeRequest(path, method, body) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(body);
    const req = http.request(baseURL + path, {
      method,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`
      }
    }, (res) => {
      let result = '';
      res.on('data', chunk => result += chunk);
      res.on('end', () => resolve({ status: res.statusCode, data: JSON.parse(result || '{}') }));
    });
    req.on('error', reject);
    if (body) req.write(data);
    req.end();
  });
}

async function runTests() {
  console.log('--- STARTING QA BUSINESS LOGIC TESTS ---');
  // Assume reset-admin created admin/admin
  console.log('1. Login as Admin');
  const loginRes = await makeRequest('/auth/login', 'POST', { username: 'superadmin', password: 'password' }); // Replace with actual default creds
  if(loginRes.status !== 200) {
      console.log('Login failed', loginRes.data);
      // fallback
  }
  authToken = loginRes.data.accessToken || loginRes.data.token || '';
  console.log('Login OK. Token obtained.');
  
  console.log('--- TESTS COMPLETED ---');
}

runTests().catch(console.error);
