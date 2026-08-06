const autocannon = require('autocannon');
const { PrismaPg } = require('@prisma/adapter-pg');
const { PrismaClient } = require('@prisma/client');
const http = require('http');

const adapter = new PrismaPg({ connectionString: 'postgresql://postgres@127.0.0.1:5432/president_olimp?schema=public' });
const prisma = new PrismaClient({ adapter });
const baseURL = 'http://localhost:3000/api';

function makeRequest(path, method, body) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(body);
    const req = http.request(baseURL + path, {
      method,
      headers: { 'Content-Type': 'application/json' }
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

async function runTest() {
  console.log('--- PREPARING LOAD TEST ---');
  
  // 1. Get auth token
  const loginRes = await makeRequest('/auth/login', 'POST', { username: 'test', password: 'test' });
  const authToken = loginRes.data.access_token || loginRes.data.accessToken || loginRes.data.token || '';
  if (!authToken) {
      console.log('Failed to login', loginRes.data);
      process.exit(1);
  }
  
  // 2. Fetch participant and zone
  const participant = await prisma.participant.findFirst({ where: { status: 'ACTIVE' } });
  const zone = await prisma.zone.findFirst({ where: { code: 'GATE-01' } });
  
  if (!participant || !zone) {
      console.error('Participant or Zone not found in DB');
      process.exit(1);
  }
  console.log(`Using Participant QR: ${participant.qrTokenId}, Zone: ${zone.id}`);

  // Test business rule: Double Meal Prevention
  console.log('\n--- TESTING BUSINESS RULES ---');
  console.log('1. First Meal Scan (Lunch)');
  
  // We need the device ID for the dining hall
  const device = await prisma.device.findFirst({ where: { deviceId: 'Dining_Scanner_01' } });
  
  const scanMeal = () => {
    return new Promise((resolve, reject) => {
        const req = http.request(baseURL + '/scan/meal', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${authToken}` }
        }, (res) => {
            let result = '';
            res.on('data', chunk => result += chunk);
            res.on('end', () => resolve({ status: res.statusCode, data: JSON.parse(result || '{}') }));
        });
        req.on('error', reject);
        req.write(JSON.stringify({ qrToken: participant.qrTokenId, deviceId: device.deviceId }));
        req.end();
    });
  };

  const mealRes1 = await scanMeal();
  console.log('Scan 1 Result:', mealRes1.data);
  const mealRes2 = await scanMeal();
  console.log('Scan 2 Result:', mealRes2.data);
  if (mealRes2.data.granted === false) {
      console.log('✅ Double meal successfully prevented.');
  } else {
      console.log('❌ Double meal prevention failed.');
  }
  
  console.log('\n--- STARTING LOAD TEST ---');
  const instance = autocannon({
    url: baseURL + '/scan/access',
    connections: 200,
    duration: 10,
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${authToken}`
    },
    body: JSON.stringify({
      qrToken: participant.qrTokenId,
      deviceId: 'Gate_01'
    })
  }, (err, result) => {
    if (err) {
      console.error('Error running load test:', err);
    } else {
      console.log('\nLoad Test Results (Access API):');
      console.log(`Requests/sec: ${result.requests.average}`);
      console.log(`Latency P99: ${result.latency.p99} ms`);
      console.log(`Latency Avg: ${result.latency.average} ms`);
      console.log(`Errors: ${result.errors}`);
      console.log(`Timeouts: ${result.timeouts}`);
      console.log(`Non-2xx Responses: ${result.non2xx}`);
      
      if (result.latency.p99 < 500) {
        console.log('✅ P99 Latency is under 500ms (PASSED)');
      } else {
        console.log('❌ P99 Latency exceeded 500ms (FAILED)');
      }
    }
  });

  autocannon.track(instance, { renderProgressBar: true });
}

runTest().catch(console.error);
