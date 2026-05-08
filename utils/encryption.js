const crypto = require('crypto');

const algorithm = 'aes-256-cbc';

// Require that ENCRYPTION_KEY is provided as a 64-character hexadecimal string (32 bytes)
const keyHex = process.env.ENCRYPTION_KEY;
if (!keyHex || keyHex.length !== 64) {
  throw new Error("ENCRYPTION_KEY environment variable must be set to a 64-character hexadecimal string.");
}
const keyBuffer = Buffer.from(keyHex, 'hex');

function encrypt(text) {
  // Generate a new random IV for each encryption
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(algorithm, keyBuffer, iv);
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  // Return the IV (in hex) concatenated with the encrypted text, separated by a colon
  return `${iv.toString('hex')}:${encrypted}`;
}

function decrypt(text) {
  const parts = text.split(':');
  if (parts.length !== 2) {
    throw new Error("Invalid encrypted text format. Expected format is iv:encryptedText");
  }
  const [ivHex, encryptedText] = parts;
  const iv = Buffer.from(ivHex, 'hex');
  const decipher = crypto.createDecipheriv(algorithm, keyBuffer, iv);
  let decrypted = decipher.update(encryptedText, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  return decrypted;
}

module.exports = { encrypt, decrypt };
