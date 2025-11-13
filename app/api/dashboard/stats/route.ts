import { query } from "@/lib/db"
import type { NextRequest } from "next/server"

export async function GET(request: NextRequest) {
  try {
    // Get revenue from invoices (use amount instead of remaining_balance)
    const revenue = (await query(
      `SELECT COALESCE(SUM(amount), 0) as total FROM invoices WHERE payment_status IN ('paid', 'partially_paid')`,
    )) as any[]

    // Get expenses from bills (use amount instead of remaining_balance)
    const expenses = (await query(
      `SELECT COALESCE(SUM(amount), 0) as total FROM bills WHERE payment_status IN ('paid', 'partially_paid')`,
    )) as any[]

    // Get accounts receivable (invoices not yet paid)
    const ar = (await query(
      `SELECT COALESCE(SUM(total_amount), 0) as total FROM invoices WHERE payment_status IN ('unpaid', 'partially_paid')`,
    )) as any[]

    // Get accounts payable (bills not yet paid)
    const ap = (await query(
      `SELECT COALESCE(SUM(total_amount), 0) as total FROM bills WHERE payment_status IN ('unpaid', 'partially_paid')`,
    )) as any[]

    // Get fixed assets book value
    const fa = (await query(
      `SELECT COALESCE(SUM(book_value), 0) as total FROM fixed_assets WHERE status = 'active'`,
    )) as any[]

    const totalRevenue = Number(revenue[0]?.total || 0)
    const totalExpenses = Number(expenses[0]?.total || 0)
    const totalAR = Number(ar[0]?.total || 0)
    const totalAP = Number(ap[0]?.total || 0)
    const totalFA = Number(fa[0]?.total || 0)

    return Response.json({
      totalRevenue,
      totalExpenses,
      netIncome: totalRevenue - totalExpenses,
      accountsReceivable: totalAR,
      accountsPayable: totalAP,
      fixedAssets: totalFA,
    })
  } catch (error) {
    console.error("[v0] Dashboard stats error:", error)
    return Response.json({ error: "Failed to fetch stats" }, { status: 500 })
  }
}
