const http = require('http');

const API_URL = 'http://localhost:3001/bugs';

function request(url, options, bodyData) {
  return new Promise((resolve, reject) => {
    const req = http.request(url, options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          data: data ? JSON.parse(data) : null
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
  console.log('--- Starting API Tests ---\n');
  let bugId = null;

  try {
    // 1. GET /bugs (initially empty)
    console.log('TEST 1: GET /bugs');
    let res = await request(API_URL, { method: 'GET' });
    console.log('Response:', res.statusCode, res.data);
    if (res.statusCode !== 200) throw new Error('Expected 200 OK');
    
    // 2. POST /bugs (create a high priority bug)
    console.log('\nTEST 2: POST /bugs (Create High Priority)');
    res = await request(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, { title: 'Test High Priority Bug', priority: 'High' });
    console.log('Response:', res.statusCode, res.data);
    if (res.statusCode !== 201) throw new Error('Expected 201 Created');
    bugId = res.data.id;
    
    // 3. GET /bugs (verify creation)
    console.log('\nTEST 3: GET /bugs (Verify Creation)');
    res = await request(API_URL, { method: 'GET' });
    console.log('Response:', res.statusCode, res.data.length, 'bugs');
    if (!res.data.find(b => b.id === bugId)) throw new Error('Bug not found in GET response');

    // 4. DELETE /bugs/:id
    console.log('\nTEST 4: DELETE /bugs/:id');
    res = await request(`${API_URL}/${bugId}`, { method: 'DELETE' });
    console.log('Response:', res.statusCode);
    if (res.statusCode !== 204) throw new Error('Expected 204 No Content');

    // 5. GET /bugs (verify deletion)
    console.log('\nTEST 5: GET /bugs (Verify Deletion)');
    res = await request(API_URL, { method: 'GET' });
    console.log('Response:', res.statusCode, res.data.length, 'bugs');
    if (res.data.find(b => b.id === bugId)) throw new Error('Bug was not deleted');

    console.log('\n✅ All Tests Passed successfully!');
  } catch (err) {
    console.error('\n❌ Test Failed:', err.message);
  }
}

runTests();
