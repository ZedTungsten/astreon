import { type NextRequest, NextResponse } from "next/server"
import { query } from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    const sessionData = request.cookies.get("auth-session")?.value
    const asOfDate = request.nextUrl.searchParams.get("date") || new Date().toISOString().split("T")[0]

    if (!sessionData) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const user = JSON.parse(sessionData)

    const data: any[] = await query(
      `SELECT 
        c.customer_code, c.customer_name,
        COUNT(i.id) as invoice_count,
        COALESCE(SUM(i.total_amount), 0) as total_amount,
        COALESCE(SUM(CASE WHEN DATEDIFF(?, i.due_date) > 90 THEN i.total_amount ELSE 0 END), 0) as over_90_days,
        COALESCE(SUM(CASE WHEN DATEDIFF(?, i.due_date) BETWEEN 61 AND 90 THEN i.total_amount ELSE 0 END), 0) as days_61_90,
        COALESCE(SUM(CASE WHEN DATEDIFF(?, i.due_date) BETWEEN 31 AND 60 THEN i.total_amount ELSE 0 END), 0) as days_31_60,
        COALESCE(SUM(CASE WHEN DATEDIFF(?, i.due_date) BETWEEN 1 AND 30 THEN i.total_amount ELSE 0 END), 0) as days_1_30,
        COALESCE(SUM(CASE WHEN DATEDIFF(?, i.due_date) <= 0 THEN i.total_amount ELSE 0 END), 0) as not_due
       FROM customers c
       LEFT JOIN invoices i ON c.id = i.customer_id AND i.payment_status IN ('unpaid', 'partially_paid')
       WHERE c.company_id = ?
       GROUP BY c.id, c.customer_code, c.customer_name
       ORDER BY c.customer_name`,
      [asOfDate, asOfDate, asOfDate, asOfDate, asOfDate, user.company_id],
    )

    return NextResponse.json({ data })
  } catch (error) {
    console.error("Error generating aging report:", error)
    return NextResponse.json({ error: "Failed to generate report" }, { status: 500 })
  }
}
