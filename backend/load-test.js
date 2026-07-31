const autocannon = require('autocannon');

async function runLoadTest() {
  console.log('Starting Load Test on /api/scan/access...');
  
  const instance = autocannon({
    url: 'http://localhost:3000/api/scan/access',
    connections: 200,
    duration: 10,
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      // We will need to inject a valid JWT token here if auth is required
      // 'Authorization': 'Bearer ...'
    },
    body: JSON.stringify({
      qrToken: 'test-qr-token', // we should use a valid or seeded token
      zoneId: 'test-zone-id', // seeded zone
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
      
      if (result.latency.p99 < 500) {
        console.log('✅ P99 Latency is under 500ms (PASSED)');
      } else {
        console.log('❌ P99 Latency exceeded 500ms (FAILED)');
      }
    }
  });

  autocannon.track(instance, { renderProgressBar: true });
}

runLoadTest();
