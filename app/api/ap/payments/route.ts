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
      `SELECT bp.id, bp.payment_number, b.bill_number, v.vendor_name,
              bp.payment_date, bp.amount, bp.payment_method
       FROM bill_payments bp
       JOIN bills b ON bp.bill_id = b.id
       JOIN vendors v ON b.vendor_id = v.id
       WHERE bp.company_id = ?
       ORDER BY bp.payment_date DESC`,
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
      `SELECT payment_number FROM bill_payments 
       WHERE company_id = ? 
       ORDER BY payment_number DESC LIMIT 1`,
      [user.company_id],
    )

    let paymentNumber = "BP-00001"
    if (lastPayment.length > 0) {
      const lastNum = Number.parseInt(lastPayment[0].payment_number.replace("BP-", ""))
      paymentNumber = "BP-" + String(lastNum + 1).padStart(5, "0")
    }

    const result: any = await query(
      `INSERT INTO bill_payments 
       (company_id, payment_number, bill_id, payment_date, amount,
        payment_method, reference_number, notes, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        user.company_id,
        paymentNumber,
        body.bill_id,
        body.payment_date,
        body.amount,
        body.payment_method,
        body.reference_number || null,
        body.notes || null,
        user.id,
      ],
    )

    // Update bill payment status
    const bill: any[] = await query("SELECT total_amount FROM bills WHERE id = ?", [body.bill_id])
    const totalPayments: any[] = await query(
      "SELECT COALESCE(SUM(amount), 0) as paid FROM bill_payments WHERE bill_id = ?",
      [body.bill_id],
    )

    const total = bill[0].total_amount
    const paid = totalPayments[0].paid + body.amount

    let status = "unpaid"
    if (paid >= total) {
      status = "paid"
    } else if (paid > 0) {
      status = "partially_paid"
    }

    await query("UPDATE bills SET payment_status = ? WHERE id = ?", [status, body.bill_id])

    return NextResponse.json({ id: result.insertId }, { status: 201 })
  } catch (error) {
    console.error("Error creating payment:", error)
    return NextResponse.json({ error: "Failed to create payment" }, { status: 500 })
  }
}
