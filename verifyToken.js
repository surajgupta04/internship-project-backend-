require('dotenv').config();

const jwt = require('jsonwebtoken');

console.log('🔑 Current JWT_SECRET:', process.env.JWT_SECRET);

// Test creating and verifying a new token
const testPayload = { 
  adminId: 'test123', 
  type: 'super-admin', 
  isAdmin: true 
};

try {
  // Create a new test token
  const newToken = jwt.sign(testPayload, process.env.JWT_SECRET, { expiresIn: '1h' });
  console.log('✅ New token created:', newToken);
  
  // Verify the new token
  const decoded = jwt.verify(newToken, process.env.JWT_SECRET);
  console.log('✅ New token verified successfully');
  console.log('📋 Decoded payload:', decoded);
  
} catch (error) {
  console.log('❌ Error with current secret:', error.message);
}

// Test the old token (this should fail)
const oldToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJhZG1pbklkIjoiNjhlNzk3OGVmMWJjYWQ5YTViYmFlYWE0IiwidHlwZSI6InN1cGVyLWFkbWluIiwiaXNBZG1pbiI6dHJ1ZSwiaWF0IjoxNzYwMDA4MDc4LCJleHAiOjE3NjA2MTI4Nzh9.ImqAFoaoeg5iOo8fTgtbxupzlD8enUJm-028IHe2_Dc';

console.log('\n🔍 Testing old token...');
try {
  const decodedOld = jwt.verify(oldToken, process.env.JWT_SECRET);
  console.log('✅ Old token is valid (unexpected)');
} catch (error) {
  console.log('❌ Old token invalid (expected):', error.message);
}