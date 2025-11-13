import { type NextRequest, NextResponse } from "next/server"
import { query } from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    const sessionData = request.cookies.get("auth-session")?.value
    const dateParam = request.nextUrl.searchParams.get("date")

    if (!sessionData) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const user = JSON.parse(sessionData)
    const asOfDate = dateParam || new Date().toISOString().split("T")[0]

    const items = await query(
      `SELECT ca.account_number, ca.account_name, ca.account_type,
              COALESCE(SUM(CASE WHEN jel.debit > 0 THEN jel.debit ELSE 0 END), 0) as total_debit,
              COALESCE(SUM(CASE WHEN jel.credit > 0 THEN jel.credit ELSE 0 END), 0) as total_credit
       FROM chart_of_accounts ca
       LEFT JOIN journal_entry_lines jel ON ca.id = jel.account_id
       LEFT JOIN journal_entries je ON jel.je_id = je.id
       WHERE ca.company_id = ? AND ca.is_active = 1 
       AND (je.je_date <= ? OR je.id IS NULL)
       AND (je.status = 'posted' OR je.id IS NULL)
       GROUP BY ca.id, ca.account_number, ca.account_name, ca.account_type
       ORDER BY ca.account_type, ca.account_number`,
      [user.company_id, asOfDate],
    )

    return NextResponse.json({ items })
  } catch (error) {
    console.error("Error fetching trial balance:", error)
    return NextResponse.json({ error: "Failed to fetch trial balance" }, { status: 500 })
  }
}
