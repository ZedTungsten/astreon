import { type NextRequest, NextResponse } from "next/server"
import { query } from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    const sessionData = request.cookies.get("auth-session")?.value

    if (!sessionData) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const user = JSON.parse(sessionData)
    const vendors = await query(
      `SELECT id, vendor_code, vendor_name, email, phone, city, country,
              payment_terms, credit_limit, total_outstanding, status
       FROM vendors 
       WHERE company_id = ? AND status = 'active'
       ORDER BY vendor_name`,
      [user.company_id],
    )

    return NextResponse.json({ vendors })
  } catch (error) {
    console.error("Error fetching vendors:", error)
    return NextResponse.json({ error: "Failed to fetch vendors" }, { status: 500 })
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
      `INSERT INTO vendors 
       (company_id, vendor_code, vendor_name, vendor_type, email, phone,
        city, country, payment_terms, status)
       VALUES (?, ?, ?, 'company', ?, ?, ?, ?, 'Net 30', 'active')`,
      [user.company_id, body.vendor_code, body.vendor_name, body.email, body.phone, body.city, body.country],
    )

    return NextResponse.json({ id: result.insertId }, { status: 201 })
  } catch (error) {
    console.error("Error creating vendor:", error)
    return NextResponse.json({ error: "Failed to create vendor" }, { status: 500 })
  }
}
