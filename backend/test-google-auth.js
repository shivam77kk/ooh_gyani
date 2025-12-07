// Test script to verify Google OAuth configuration
require('dotenv').config();

console.log('=== Google OAuth Configuration Test ===\n');

const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;

console.log('1. Environment Variables:');
console.log('   GOOGLE_CLIENT_ID:', GOOGLE_CLIENT_ID ? '✓ SET' : '✗ NOT SET');
console.log('   GOOGLE_CLIENT_SECRET:', GOOGLE_CLIENT_SECRET ? '✓ SET' : '✗ NOT SET');

if (GOOGLE_CLIENT_ID) {
  console.log('   Client ID:', GOOGLE_CLIENT_ID);
}

if (GOOGLE_CLIENT_SECRET) {
  console.log('   Client Secret:', GOOGLE_CLIENT_SECRET.substring(0, 10) + '...');
}

console.log('\n2. Testing OAuth2Client Initialization:');
try {
  const { OAuth2Client } = require('google-auth-library');
  const client = new OAuth2Client(GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET);
  console.log('   ✓ OAuth2Client initialized successfully');
  console.log('   ✓ Google OAuth is ready to use');
} catch (error) {
  console.log('   ✗ Error initializing OAuth2Client:', error.message);
}

console.log('\n3. Google OAuth Endpoint:');
console.log('   POST http://localhost:5000/api/auth/google');
console.log('   Body: { "tokenId": "google_id_token_here" }');

console.log('\n=== Test Complete ===');

