const http = require('http');

const PORT = 5000;
const BASE_URL = `http://localhost:${PORT}`;

// Helper function to make HTTP requests
const request = (path, method = 'GET', data = null, headers = {}) => {
  return new Promise((resolve, reject) => {
    const payload = data ? JSON.stringify(data) : '';
    const options = {
      hostname: 'localhost',
      port: PORT,
      path,
      method,
      headers: {
        'Content-Type': 'application/json',
        ...headers
      }
    };

    if (payload) {
      options.headers['Content-Length'] = Buffer.byteLength(payload);
    }

    const req = http.request(options, (res) => {
      let body = '';
      res.setEncoding('utf8');
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        let parsed = body;
        try {
          parsed = JSON.parse(body);
        } catch (e) {
          // Keep as string
        }
        resolve({ statusCode: res.statusCode, data: parsed });
      });
    });

    req.on('error', (e) => reject(e));

    if (payload) {
      req.write(payload);
    }
    req.end();
  });
};

const runTests = async () => {
  console.log('=== STARTING BACKEND PORTFOLIO API TESTS ===\n');
  let jwtToken = '';
  let testSkillId = '';

  // Test 1: Admin Login (Success)
  try {
    console.log('Test 1: Admin Login with correct credentials...');
    const res = await request('/api/auth/login', 'POST', {
      username: 'admin',
      password: 'adminpassword123'
    });
    if (res.statusCode === 200 && res.data.success && res.data.token) {
      jwtToken = res.data.token;
      console.log('  [PASS] Login successful! Token received.\n');
    } else {
      throw new Error(`Failed with status ${res.statusCode}: ${JSON.stringify(res.data)}`);
    }
  } catch (err) {
    console.error('  [FAIL] Test 1 failed:', err.message, '\n');
    process.exit(1);
  }

  // Test 2: Admin Login (Failure)
  try {
    console.log('Test 2: Admin Login with incorrect credentials...');
    const res = await request('/api/auth/login', 'POST', {
      username: 'admin',
      password: 'wrongpassword'
    });
    if (res.statusCode === 401) {
      console.log('  [PASS] Correctly rejected login with HTTP 401!\n');
    } else {
      throw new Error(`Expected status 401, but got ${res.statusCode}`);
    }
  } catch (err) {
    console.error('  [FAIL] Test 2 failed:', err.message, '\n');
  }

  // Test 3: Token Verification
  try {
    console.log('Test 3: Token verification...');
    const res = await request('/api/auth/verify', 'GET', null, {
      'Authorization': `Bearer ${jwtToken}`
    });
    if (res.statusCode === 200 && res.data.success) {
      console.log('  [PASS] Token verification successful!\n');
    } else {
      throw new Error(`Failed with status ${res.statusCode}`);
    }
  } catch (err) {
    console.error('  [FAIL] Test 3 failed:', err.message, '\n');
  }

  // Test 4: Retrieve Projects (Public)
  try {
    console.log('Test 4: Fetch projects list (public access)...');
    const res = await request('/api/projects');
    if (res.statusCode === 200 && Array.isArray(res.data)) {
      console.log(`  [PASS] Found ${res.data.length} projects in database!\n`);
    } else {
      throw new Error(`Expected array, got status ${res.statusCode}`);
    }
  } catch (err) {
    console.error('  [FAIL] Test 4 failed:', err.message, '\n');
  }

  // Test 5: Fetch Skills (Public)
  try {
    console.log('Test 5: Fetch skills list (public access)...');
    const res = await request('/api/skills');
    if (res.statusCode === 200 && Array.isArray(res.data)) {
      console.log(`  [PASS] Found ${res.data.length} skills in database!\n`);
    } else {
      throw new Error(`Expected array, got status ${res.statusCode}`);
    }
  } catch (err) {
    console.error('  [FAIL] Test 5 failed:', err.message, '\n');
  }

  // Test 6: Create Skill (Protected Route - Unauthorized Check)
  try {
    console.log('Test 6: Try creating skill without authorization token...');
    const res = await request('/api/skills', 'POST', {
      name: 'Unauthorized Skill',
      type: 'technology',
      description: 'Testing',
      icon: 'lock'
    });
    if (res.statusCode === 401) {
      console.log('  [PASS] Correctly rejected unauthorized mutation with HTTP 401!\n');
    } else {
      throw new Error(`Expected status 401, but got ${res.statusCode}`);
    }
  } catch (err) {
    console.error('  [FAIL] Test 6 failed:', err.message, '\n');
  }

  // Test 7: Create Skill (Protected Route - Authorized Check)
  try {
    console.log('Test 7: Create a new skill (Express.js) with valid token...');
    const res = await request('/api/skills', 'POST', {
      name: 'Express.js',
      type: 'technology',
      description: 'Backend API Framework',
      icon: 'server'
    }, {
      'Authorization': `Bearer ${jwtToken}`
    });
    if (res.statusCode === 201 && res.data.success) {
      testSkillId = res.data.data._id;
      console.log(`  [PASS] Skill created successfully! ID: ${testSkillId}\n`);
    } else {
      throw new Error(`Failed with status ${res.statusCode}: ${JSON.stringify(res.data)}`);
    }
  } catch (err) {
    console.error('  [FAIL] Test 7 failed:', err.message, '\n');
  }

  // Test 8: Update Skill
  try {
    console.log(`Test 8: Update skill (ID: ${testSkillId}) details...`);
    const res = await request(`/api/skills/${testSkillId}`, 'PUT', {
      name: 'Express.js (Updated)',
      type: 'technology',
      description: 'Robust Node.js Framework',
      icon: 'server'
    }, {
      'Authorization': `Bearer ${jwtToken}`
    });
    if (res.statusCode === 200 && res.data.success && res.data.data.name === 'Express.js (Updated)') {
      console.log('  [PASS] Skill updated successfully!\n');
    } else {
      throw new Error(`Failed with status ${res.statusCode}: ${JSON.stringify(res.data)}`);
    }
  } catch (err) {
    console.error('  [FAIL] Test 8 failed:', err.message, '\n');
  }

  // Test 9: Delete Skill
  try {
    console.log(`Test 9: Delete skill (ID: ${testSkillId})...`);
    const res = await request(`/api/skills/${testSkillId}`, 'DELETE', null, {
      'Authorization': `Bearer ${jwtToken}`
    });
    if (res.statusCode === 200 && res.data.success) {
      console.log('  [PASS] Skill deleted successfully!\n');
    } else {
      throw new Error(`Failed with status ${res.statusCode}`);
    }
  } catch (err) {
    console.error('  [FAIL] Test 9 failed:', err.message, '\n');
  }

  // Test 10: Verify delete happened
  try {
    console.log('Test 10: Fetch skills list to verify deletion...');
    const res = await request('/api/skills');
    const expressSkill = res.data.find(s => s.name.includes('Express.js'));
    if (!expressSkill) {
      console.log('  [PASS] Deletion verified! Skill is no longer in database.\n');
    } else {
      throw new Error('Express.js skill still found in database after delete operation');
    }
  } catch (err) {
    console.error('  [FAIL] Test 10 failed:', err.message, '\n');
  }

  // Test 11: Submit Contact Message (Public Route)
  let testMsgId = '';
  try {
    console.log('Test 11: Submit a contact message...');
    const res = await request('/api/contact', 'POST', {
      name: 'John Test',
      email: 'john.test@example.com',
      subject: 'Inquiry about MERN conversion',
      message: 'Hello, this is a simulated contact message from verification suite.'
    });
    if (res.statusCode === 201 && res.data.success) {
      testMsgId = res.data.data._id;
      console.log(`  [PASS] Contact message submitted successfully! ID: ${testMsgId}\n`);
    } else {
      throw new Error(`Failed with status ${res.statusCode}: ${JSON.stringify(res.data)}`);
    }
  } catch (err) {
    console.error('  [FAIL] Test 11 failed:', err.message, '\n');
  }

  // Test 12: Fetch Contact Messages (Unauthorized Check)
  try {
    console.log('Test 12: Try to retrieve contact messages without authorization token...');
    const res = await request('/api/contact');
    if (res.statusCode === 401) {
      console.log('  [PASS] Correctly rejected unauthorized GET with HTTP 401!\n');
    } else {
      throw new Error(`Expected status 401, but got ${res.statusCode}`);
    }
  } catch (err) {
    console.error('  [FAIL] Test 12 failed:', err.message, '\n');
  }

  // Test 13: Fetch Contact Messages (Authorized Check)
  try {
    console.log('Test 13: Fetch contact messages list with valid token...');
    const res = await request('/api/contact', 'GET', null, {
      'Authorization': `Bearer ${jwtToken}`
    });
    if (res.statusCode === 200 && Array.isArray(res.data)) {
      const foundMsg = res.data.find(m => m._id === testMsgId);
      if (foundMsg) {
        console.log(`  [PASS] Successfully retrieved message! Found ${res.data.length} messages in total.\n`);
      } else {
        throw new Error('Our submitted contact message was not found in the admin retrieval list');
      }
    } else {
      throw new Error(`Failed with status ${res.statusCode}`);
    }
  } catch (err) {
    console.error('  [FAIL] Test 13 failed:', err.message, '\n');
  }

  // Test 14: Delete Contact Message
  try {
    console.log(`Test 14: Delete contact message (ID: ${testMsgId}) as admin...`);
    const res = await request(`/api/contact/${testMsgId}`, 'DELETE', null, {
      'Authorization': `Bearer ${jwtToken}`
    });
    if (res.statusCode === 200 && res.data.success) {
      console.log('  [PASS] Contact message deleted successfully!\n');
    } else {
      throw new Error(`Failed with status ${res.statusCode}`);
    }
  } catch (err) {
    console.error('  [FAIL] Test 14 failed:', err.message, '\n');
  }

  console.log('=== ALL BACKEND PORTFOLIO API TESTS COMPLETED ===');
};

runTests();
