const http = require('http');

const API_URL = 'http://localhost:3001';

function request(url, options, bodyData) {
  return new Promise((resolve, reject) => {
    const req = http.request(url, options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          data: data && res.headers['content-type']?.includes('application/json') ? JSON.parse(data) : data
        });
      });
    });
    req.on('error', reject);
    if (bodyData) {
      req.write(JSON.stringify(bodyData));
    }
    req.end();
  });
}

async function runTests() {
  console.log('--- Starting Extended API Tests ---\n');
  let bugId = null;

  try {
    // 1. POST /bugs
    console.log('TEST 1: POST /bugs');
    let res = await request(`${API_URL}/bugs`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, { title: 'Integration Test Bug', priority: 'High' });
    if (res.statusCode !== 201) throw new Error(`Expected 201 Created, got ${res.statusCode}`);
    bugId = res.data.id;
    if (!res.data.statusTimestamps['Open']) throw new Error('Missing statusTimestamps on creation');
    console.log('Response: 201, Bug ID:', bugId);

    // 2. PUT /bugs/:id
    console.log('\nTEST 2: PUT /bugs/:id');
    res = await request(`${API_URL}/bugs/${bugId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' }
    }, { status: 'In Progress' });
    if (res.statusCode !== 200) throw new Error(`Expected 200 OK, got ${res.statusCode}`);
    if (!res.data.statusTimestamps['In Progress']) throw new Error('Missing new statusTimestamp after update');
    console.log('Response: 200, Updated status');

    // 3. DELETE /bugs/:id
    console.log('\nTEST 3: DELETE /bugs/:id');
    res = await request(`${API_URL}/bugs/${bugId}`, { method: 'DELETE' });
    if (res.statusCode !== 204) throw new Error(`Expected 204 No Content, got ${res.statusCode}`);
    console.log('Response: 204');

    // 4. GET /logs
    console.log('\nTEST 4: GET /logs (Verify Audit)');
    res = await request(`${API_URL}/logs`, { method: 'GET' });
    if (res.statusCode !== 200) throw new Error(`Expected 200 OK, got ${res.statusCode}`);
    if (!res.data.includes('CREATED') || !res.data.includes('DELETED') || !res.data.includes('UPDATED')) {
      throw new Error('Logs missing expected audit events');
    }
    console.log('Response: 200, Logs verified');

    console.log('\n✅ All Tests Passed successfully!');
  } catch (err) {
    console.error('\n❌ Test Failed:', err.message);
    process.exit(1);
  }
}

runTests();
