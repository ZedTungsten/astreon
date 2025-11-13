import { type NextRequest, NextResponse } from "next/server"
import { query } from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    const sessionData = request.cookies.get("auth-session")?.value

    if (!sessionData) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const user = JSON.parse(sessionData)
    const invoices = await query(
      `SELECT i.id, i.invoice_number, c.customer_name, i.invoice_date, i.due_date,
              i.total_amount, i.payment_status, i.invoice_status, i.created_at
       FROM invoices i
       JOIN customers c ON i.customer_id = c.id
       WHERE i.company_id = ?
       ORDER BY i.invoice_date DESC`,
      [user.company_id],
    )

    return NextResponse.json({ invoices })
  } catch (error) {
    console.error("Error fetching invoices:", error)
    return NextResponse.json({ error: "Failed to fetch invoices" }, { status: 500 })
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

    const lastInvoice: any[] = await query(
      `SELECT invoice_number FROM invoices 
       WHERE company_id = ? 
       ORDER BY invoice_number DESC LIMIT 1`,
      [user.company_id],
    )

    let invoiceNumber = "INV-00001"
    if (lastInvoice.length > 0) {
      const lastNum = Number.parseInt(lastInvoice[0].invoice_number.replace("INV-", ""))
      invoiceNumber = "INV-" + String(lastNum + 1).padStart(5, "0")
    }

    const totalAmount = body.total_amount + (body.tax_amount || 0)

    const result: any = await query(
      `INSERT INTO invoices 
       (company_id, invoice_number, customer_id, invoice_date, due_date, amount,
        tax_amount, total_amount, description, currency_code,
        payment_status, invoice_status, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'USD', 'unpaid', 'draft', ?)`,
      [
        user.company_id,
        invoiceNumber,
        body.customer_id,
        body.invoice_date,
        body.due_date,
        totalAmount || 0,
        body.tax_amount || 0,
        totalAmount || 0,
        body.description,
        user.id,
      ],
    )

    return NextResponse.json({ id: result.insertId }, { status: 201 })
  } catch (error) {
    console.error("Error creating invoice:", error)
    return NextResponse.json({ error: "Failed to create invoice" }, { status: 500 })
  }
}
