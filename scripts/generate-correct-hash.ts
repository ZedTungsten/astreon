import crypto from "crypto"

const password = "password123"
const hash = crypto.createHash("sha256").update(password).digest("hex")

console.log("Correct password hash for 'password123':")
console.log(hash)
console.log("\nUse this SQL command to update the database:")
console.log(`UPDATE users SET password_hash = '${hash}' WHERE email = 'admin@company.com';`)
