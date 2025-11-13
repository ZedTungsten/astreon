import { type NextRequest, NextResponse } from "next/server"
import { query } from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    const sessionData = request.cookies.get("auth-session")?.value

    if (!sessionData) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const user = JSON.parse(sessionData)
    const summaries = await query(
      `SELECT 
        ac.category_name,
        COUNT(fa.id) as total_assets,
        COALESCE(SUM(fa.purchase_amount), 0) as total_cost,
        COALESCE(SUM(fa.accumulated_depreciation), 0) as total_depreciation,
        COALESCE(SUM(fa.book_value), 0) as total_book_value
       FROM fixed_assets fa
       JOIN asset_categories ac ON fa.category_id = ac.id
       WHERE fa.company_id = ? AND fa.status = 'active'
       GROUP BY ac.id, ac.category_name
       ORDER BY ac.category_name`,
      [user.company_id],
    )

    return NextResponse.json({ summaries })
  } catch (error) {
    console.error("Error fetching depreciation:", error)
    return NextResponse.json({ error: "Failed to fetch depreciation" }, { status: 500 })
  }
}
