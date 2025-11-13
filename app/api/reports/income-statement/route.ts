import { type NextRequest, NextResponse } from "next/server"
import { query } from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    const sessionData = request.cookies.get("auth-session")?.value
    const startDate = request.nextUrl.searchParams.get("start") || "2024-01-01"
    const endDate = request.nextUrl.searchParams.get("end") || new Date().toISOString().split("T")[0]

    if (!sessionData) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const user = JSON.parse(sessionData)

    const incomeAccounts: any[] = await query(
      `SELECT account_number, account_name,
              COALESCE(SUM(CASE WHEN jel.credit > 0 THEN jel.credit ELSE 0 END), 0) as total
       FROM chart_of_accounts ca
       LEFT JOIN journal_entry_lines jel ON ca.id = jel.account_id
       LEFT JOIN journal_entries je ON jel.je_id = je.id
       WHERE ca.company_id = ? AND ca.account_type = 'income'
       AND (je.je_date BETWEEN ? AND ? OR je.id IS NULL)
       AND (je.status = 'posted' OR je.id IS NULL)
       GROUP BY ca.id, ca.account_number, ca.account_name
       ORDER BY ca.account_number`,
      [user.company_id, startDate, endDate],
    )

    const expenseAccounts: any[] = await query(
      `SELECT account_number, account_name,
              COALESCE(SUM(CASE WHEN jel.debit > 0 THEN jel.debit ELSE 0 END), 0) as total
       FROM chart_of_accounts ca
       LEFT JOIN journal_entry_lines jel ON ca.id = jel.account_id
       LEFT JOIN journal_entries je ON jel.je_id = je.id
       WHERE ca.company_id = ? AND ca.account_type = 'expense'
       AND (je.je_date BETWEEN ? AND ? OR je.id IS NULL)
       AND (je.status = 'posted' OR je.id IS NULL)
       GROUP BY ca.id, ca.account_number, ca.account_name
       ORDER BY ca.account_number`,
      [user.company_id, startDate, endDate],
    )

    const totalIncome = incomeAccounts.reduce((sum: number, acc: any) => sum + (acc.total || 0), 0)
    const totalExpenses = expenseAccounts.reduce((sum: number, acc: any) => sum + (acc.total || 0), 0)

    return NextResponse.json({
      incomeAccounts,
      expenseAccounts,
      totalIncome,
      totalExpenses,
      netIncome: totalIncome - totalExpenses,
    })
  } catch (error) {
    console.error("Error generating income statement:", error)
    return NextResponse.json({ error: "Failed to generate report" }, { status: 500 })
  }
}
