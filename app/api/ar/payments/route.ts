import { type NextRequest, NextResponse } from "next/server"
import { query } from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    const sessionData = request.cookies.get("auth-session")?.value

    if (!sessionData) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const user = JSON.parse(sessionData)
    const payments = await query(
      `SELECT p.id, p.payment_number, i.invoice_number, c.customer_name,
              p.payment_date, p.amount, p.payment_method
       FROM payments p
       JOIN invoices i ON p.invoice_id = i.id
       JOIN customers c ON i.customer_id = c.id
       WHERE p.company_id = ?
       ORDER BY p.payment_date DESC`,
      [user.company_id],
    )

    return NextResponse.json({ payments })
  } catch (error) {
    console.error("Error fetching payments:", error)
    return NextResponse.json({ error: "Failed to fetch payments" }, { status: 500 })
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

    const lastPayment: any[] = await query(
      `SELECT payment_number FROM payments 
       WHERE company_id = ? 
       ORDER BY payment_number DESC LIMIT 1`,
      [user.company_id],
    )

    let paymentNumber = "PAY-00001"
    if (lastPayment.length > 0) {
      const lastNum = Number.parseInt(lastPayment[0].payment_number.replace("PAY-", ""))
      paymentNumber = "PAY-" + String(lastNum + 1).padStart(5, "0")
    }

    const result: any = await query(
      `INSERT INTO payments 
       (company_id, payment_number, invoice_id, payment_date, amount,
        payment_method, reference_number, notes, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        user.company_id,
        paymentNumber,
        body.invoice_id,
        body.payment_date,
        body.amount,
        body.payment_method,
        body.reference_number || null,
        body.notes || null,
        user.id,
      ],
    )

    // Update invoice payment status
    const invoice: any[] = await query("SELECT total_amount FROM invoices WHERE id = ?", [body.invoice_id])
    const totalPayments: any[] = await query(
      "SELECT COALESCE(SUM(amount), 0) as paid FROM payments WHERE invoice_id = ?",
      [body.invoice_id],
    )

    const total = invoice[0].total_amount
    const paid = totalPayments[0].paid + body.amount

    let status = "unpaid"
    if (paid >= total) {
      status = "paid"
    } else if (paid > 0) {
      status = "partially_paid"
    }

    await query("UPDATE invoices SET payment_status = ? WHERE id = ?", [status, body.invoice_id])

    return NextResponse.json({ id: result.insertId }, { status: 201 })
  } catch (error) {
    console.error("Error creating payment:", error)
    return NextResponse.json({ error: "Failed to create payment" }, { status: 500 })
  }
}
