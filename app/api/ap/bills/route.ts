import { type NextRequest, NextResponse } from "next/server"
import { query } from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    const sessionData = request.cookies.get("auth-session")?.value

    if (!sessionData) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const user = JSON.parse(sessionData)
    const bills = await query(
      `SELECT b.id, b.bill_number, v.vendor_name, b.bill_date, b.due_date,
              b.total_amount, b.payment_status, b.bill_status, b.created_at
       FROM bills b
       JOIN vendors v ON b.vendor_id = v.id
       WHERE b.company_id = ?
       ORDER BY b.bill_date DESC`,
      [user.company_id],
    )

    return NextResponse.json({ bills })
  } catch (error) {
    console.error("Error fetching bills:", error)
    return NextResponse.json({ error: "Failed to fetch bills" }, { status: 500 })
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

    const lastBill: any[] = await query(
      `SELECT bill_number FROM bills 
       WHERE company_id = ? 
       ORDER BY bill_number DESC LIMIT 1`,
      [user.company_id],
    )

    let billNumber = "BILL-00001"
    if (lastBill.length > 0) {
      const lastNum = Number.parseInt(lastBill[0].bill_number.replace("BILL-", ""))
      billNumber = "BILL-" + String(lastNum + 1).padStart(5, "0")
    }

    const totalAmount = body.amount + (body.tax_amount || 0)

    const result: any = await query(
      `INSERT INTO bills 
       (company_id, bill_number, vendor_id, bill_date, due_date, amount,
        tax_amount, total_amount, description, currency_code, 
        payment_status, bill_status, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'USD', 'unpaid', 'draft', ?)`,
      [
        user.company_id,
        billNumber,
        body.vendor_id,
        body.bill_date,
        body.due_date,
        body.amount,
        body.tax_amount || 0,
        totalAmount,
        body.description,
        user.id,
      ],
    )

    return NextResponse.json({ id: result.insertId }, { status: 201 })
  } catch (error) {
    console.error("Error creating bill:", error)
    return NextResponse.json({ error: "Failed to create bill" }, { status: 500 })
  }
}
