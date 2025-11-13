import { type NextRequest, NextResponse } from "next/server"
import { query } from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    const sessionData = request.cookies.get("auth-session")?.value

    if (!sessionData) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const user = JSON.parse(sessionData)
    const customers = await query(
      `SELECT id, customer_code, customer_name, email, phone, city, country,
              payment_terms, credit_limit, total_outstanding, status
       FROM customers 
       WHERE company_id = ? AND status = 'active'
       ORDER BY customer_name`,
      [user.company_id],
    )

    return NextResponse.json({ customers })
  } catch (error) {
    console.error("Error fetching customers:", error)
    return NextResponse.json({ error: "Failed to fetch customers" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const sessionData = request.cookies.get("auth-session")?.value

    if (!sessionData) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const user = JSON.parse(sessionData)
    const body = await request.json()

    const result: any = await query(
      `INSERT INTO customers 
       (company_id, customer_code, customer_name, customer_type, email, phone,
        city, country, payment_terms, status)
       VALUES (?, ?, ?, 'company', ?, ?, ?, ?, 'Net 30', 'active')`,
      [user.company_id, body.customer_code, body.customer_name, body.email, body.phone, body.city, body.country],
    )

    return NextResponse.json({ id: result.insertId }, { status: 201 })
  } catch (error) {
    console.error("Error creating customer:", error)
    return NextResponse.json({ error: "Failed to create customer" }, { status: 500 })
  }
}
