import mysql from "mysql2/promise"

const pool = mysql.createPool({
  host: process.env.DATABASE_HOST || "localhost",
  user: process.env.DATABASE_USER || "root",
  password: process.env.DATABASE_PASSWORD || "",
  database: process.env.DATABASE_NAME || "astreon2",
  waitForConnections: true,
  connectionLimit: 0,
  queueLimit: 0,
})

export async function query(sql: string, values?: any[]) {
  try {
    const connection = await pool.getConnection()
    const [results] = await connection.query(sql, values)
    connection.release()
    return results
  } catch (error: any) {
    console.error("[v0] Database error details:", {
      code: error.code,
      message: error.message,
      host: process.env.DATABASE_HOST,
      user: process.env.DATABASE_USER,
      database: process.env.DATABASE_NAME,
    })
    throw error
  }
}

export async function getConnection() {
  return pool.getConnection()
}

export default pool
