import { type NextRequest, NextResponse } from "next/server"
import { query } from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    const companyId = request.cookies.get("auth-session")?.value

    if (!companyId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const user = JSON.parse(companyId)
    const accounts = await query(
      `SELECT id, account_number, account_name, account_type, 
              current_balance, is_active 
       FROM chart_of_accounts 
       WHERE company_id = ? AND is_active = 1
       ORDER BY account_type, account_number`,
      [user.company_id],
    )

    return NextResponse.json({ accounts })
  } catch (error) {
    console.error("Error fetching accounts:", error)
    return NextResponse.json({ error: "Failed to fetch accounts" }, { status: 500 })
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
      `INSERT INTO chart_of_accounts 
       (company_id, account_number, account_name, account_type, 
        description, balance_type, opening_balance, current_balance, is_active)
       VALUES (?, ?, ?, ?, ?, 'debit', 0, 0, 1)`,
      [user.company_id, body.account_number, body.account_name, body.account_type, body.description],
    )

    return NextResponse.json({ id: result.insertId }, { status: 201 })
  } catch (error) {
    console.error("Error creating account:", error)
    return NextResponse.json({ error: "Failed to create account" }, { status: 500 })
  }
}
