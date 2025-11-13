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

    const assetAccounts: any[] = await query(
      `SELECT account_number, account_name,
              COALESCE(SUM(CASE WHEN jel.debit > 0 THEN jel.debit ELSE 0 END) - 
                       SUM(CASE WHEN jel.credit > 0 THEN jel.credit ELSE 0 END), 0) as balance
       FROM chart_of_accounts ca
       LEFT JOIN journal_entry_lines jel ON ca.id = jel.account_id
       LEFT JOIN journal_entries je ON jel.je_id = je.id
       WHERE ca.company_id = ? AND ca.account_type = 'asset'
       AND (je.je_date <= ? OR je.id IS NULL)
       AND (je.status = 'posted' OR je.id IS NULL)
       GROUP BY ca.id, ca.account_number, ca.account_name`,
      [user.company_id, asOfDate],
    )

    const liabilityAccounts: any[] = await query(
      `SELECT account_number, account_name,
              COALESCE(SUM(CASE WHEN jel.credit > 0 THEN jel.credit ELSE 0 END) - 
                       SUM(CASE WHEN jel.debit > 0 THEN jel.debit ELSE 0 END), 0) as balance
       FROM chart_of_accounts ca
       LEFT JOIN journal_entry_lines jel ON ca.id = jel.account_id
       LEFT JOIN journal_entries je ON jel.je_id = je.id
       WHERE ca.company_id = ? AND ca.account_type = 'liability'
       AND (je.je_date <= ? OR je.id IS NULL)
       AND (je.status = 'posted' OR je.id IS NULL)
       GROUP BY ca.id, ca.account_number, ca.account_name`,
      [user.company_id, asOfDate],
    )

    const equityAccounts: any[] = await query(
      `SELECT account_number, account_name,
              COALESCE(SUM(CASE WHEN jel.credit > 0 THEN jel.credit ELSE 0 END) - 
                       SUM(CASE WHEN jel.debit > 0 THEN jel.debit ELSE 0 END), 0) as balance
       FROM chart_of_accounts ca
       LEFT JOIN journal_entry_lines jel ON ca.id = jel.account_id
       LEFT JOIN journal_entries je ON jel.je_id = je.id
       WHERE ca.company_id = ? AND ca.account_type = 'equity'
       AND (je.je_date <= ? OR je.id IS NULL)
       AND (je.status = 'posted' OR je.id IS NULL)
       GROUP BY ca.id, ca.account_number, ca.account_name`,
      [user.company_id, asOfDate],
    )

    const totalAssets = assetAccounts.reduce((sum: number, acc: any) => sum + (acc.balance || 0), 0)
    const totalLiabilities = liabilityAccounts.reduce((sum: number, acc: any) => sum + (acc.balance || 0), 0)
    const totalEquity = equityAccounts.reduce((sum: number, acc: any) => sum + (acc.balance || 0), 0)

    return NextResponse.json({
      assetAccounts,
      liabilityAccounts,
      equityAccounts,
      totalAssets,
      totalLiabilities,
      totalEquity,
    })
  } catch (error) {
    console.error("Error generating balance sheet:", error)
    return NextResponse.json({ error: "Failed to generate report" }, { status: 500 })
  }
}
