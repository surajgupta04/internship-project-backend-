require('dotenv').config(); // Make sure dotenv is loaded

console.log('🔍 Environment Debug:');
console.log('JWT_SECRET:', process.env.JWT_SECRET ? '✅ Set' : '❌ Not set');
console.log('JWT_SECRET value:', process.env.JWT_SECRET || 'EMPTY');
console.log('NODE_ENV:', process.env.NODE_ENV);
console.log('PORT:', process.env.PORT);

// Test if dotenv is working
const path = require('path');
const envPath = path.resolve(__dirname, '.env');
console.log('📁 Looking for .env at:', envPath);
console.log('📁 File exists:', require('fs').existsSync(envPath));