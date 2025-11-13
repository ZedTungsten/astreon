import { type NextRequest, NextResponse } from "next/server"
import { query } from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    const sessionData = request.cookies.get("auth-session")?.value

    if (!sessionData) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const user = JSON.parse(sessionData)
    const entries = await query(
      `SELECT id, je_number, je_date, description, total_debit, total_credit, 
              status, created_at
       FROM journal_entries 
       WHERE company_id = ?
       ORDER BY je_date DESC`,
      [user.company_id],
    )

    return NextResponse.json({ entries })
  } catch (error) {
    console.error("Error fetching entries:", error)
    return NextResponse.json({ error: "Failed to fetch entries" }, { status: 500 })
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

    const lastJE: any[] = await query(
      `SELECT je_number FROM journal_entries 
       WHERE company_id = ? 
       ORDER BY je_number DESC LIMIT 1`,
      [user.company_id],
    )

    let jeNumber = "JE00001"
    if (lastJE.length > 0) {
      const lastNum = Number.parseInt(lastJE[0].je_number.replace("JE", ""))
      jeNumber = "JE" + String(lastNum + 1).padStart(5, "0")
    }

    const result: any = await query(
      `INSERT INTO journal_entries 
       (company_id, je_number, je_date, description, 
        total_debit, total_credit, status, created_by)
       VALUES (?, ?, ?, ?, ?, ?, 'draft', ?)`,
      [
        user.company_id,
        jeNumber,
        body.je_date,
        body.description,
        body.total_debit || 0,
        body.total_credit || 0,
        user.id,
      ],
    )

    return NextResponse.json({ id: result.insertId }, { status: 201 })
  } catch (error) {
    console.error("Error creating entry:", error)
    return NextResponse.json({ error: "Failed to create entry" }, { status: 500 })
  }
}
