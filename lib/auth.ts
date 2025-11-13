import crypto from "crypto"
import { query } from "./db"

export async function hashPassword(password: string): Promise<string> {
  return crypto.createHash("sha256").update(password).digest("hex")
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  const passwordHash = crypto.createHash("sha256").update(password).digest("hex")
  console.log("[v0] Password verification:", {
    inputHash: passwordHash,
    storedHash: hash,
    match: passwordHash === hash,
  })
  return passwordHash === hash
}

export async function authenticateUser(email: string, password: string, companyId: number) {
  try {
    const results: any[] = await query(
      `SELECT id, username, email, first_name, last_name, role, company_id, status 
       FROM users 
       WHERE email = ? AND company_id = ? AND status = 'active'`,
      [email, companyId],
    )

    console.log("[v0] User query results:", { found: results.length > 0, email, companyId })

    if (results.length === 0) {
      console.log("[v0] No user found with email:", email)
      return null
    }

    const user = results[0]
    const storedHash = (await query("SELECT password_hash FROM users WHERE id = ?", [user.id])) as any[]

    console.log("[v0] Stored hash query:", { found: storedHash.length > 0 })

    if (!storedHash.length) {
      console.log("[v0] No password hash found for user:", user.id)
      return null
    }

    const isValid = await verifyPassword(password, storedHash[0].password_hash)

    if (isValid) {
      await query("UPDATE users SET last_login = NOW() WHERE id = ?", [user.id])
      console.log("[v0] User authenticated successfully:", user.email)
      return user
    }

    console.log("[v0] Password verification failed for user:", email)
    return null
  } catch (error) {
    console.error("[v0] Authentication error:", error)
    return null
  }
}

export async function getUserById(userId: number) {
  try {
    const results: any[] = await query(
      "SELECT id, username, email, first_name, last_name, role, company_id FROM users WHERE id = ?",
      [userId],
    )
    return results.length > 0 ? results[0] : null
  } catch (error) {
    console.error("Error fetching user:", error)
    return null
  }
}

export async function createUser(userData: {
  company_id: number
  username: string
  email: string
  password: string
  first_name?: string
  last_name?: string
  role: "admin" | "manager" | "accountant"
}) {
  try {
    const passwordHash = await hashPassword(userData.password)

    const results: any = await query(
      `INSERT INTO users 
       (company_id, username, email, password_hash, first_name, last_name, role, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'active')`,
      [
        userData.company_id,
        userData.username,
        userData.email,
        passwordHash,
        userData.first_name || null,
        userData.last_name || null,
        userData.role,
      ],
    )

    return results.insertId
  } catch (error) {
    console.error("Error creating user:", error)
    throw error
  }
}
