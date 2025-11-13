// Utility to generate correct SHA256 password hash
// Run: node scripts/generate-password-hash.js "your-password"

const crypto = require("crypto")

function hashPassword(password) {
  return crypto.createHash("sha256").update(password).digest("hex")
}

const password = process.argv[2] || "password123"
const hash = hashPassword(password)

console.log(`\nPassword: ${password}`)
console.log(`SHA256 Hash: ${hash}`)
console.log(`\nSQL for seeding:`)
console.log(`UPDATE users SET password_hash = '${hash}' WHERE email = 'admin@company.com';`)
