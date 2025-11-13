import { type NextRequest, NextResponse } from "next/server"
import { query } from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    const sessionData = request.cookies.get("auth-session")?.value

    if (!sessionData) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const user = JSON.parse(sessionData)
    const assets = await query(
      `SELECT fa.id, fa.asset_code, fa.asset_name, ac.category_name,
              fa.purchase_date, fa.purchase_amount, fa.accumulated_depreciation,
              fa.book_value, fa.status
       FROM fixed_assets fa
       JOIN asset_categories ac ON fa.category_id = ac.id
       WHERE fa.company_id = ? AND fa.status = 'active'
       ORDER BY fa.asset_code`,
      [user.company_id],
    )

    return NextResponse.json({ assets })
  } catch (error) {
    console.error("Error fetching assets:", error)
    return NextResponse.json({ error: "Failed to fetch assets" }, { status: 500 })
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

    const lastAsset: any[] = await query(
      `SELECT asset_code FROM fixed_assets 
       WHERE company_id = ? 
       ORDER BY asset_code DESC LIMIT 1`,
      [user.company_id],
    )

    let assetCode = "FA00001"
    if (lastAsset.length > 0) {
      const lastNum = Number.parseInt(lastAsset[0].asset_code.replace("FA", ""))
      assetCode = "FA" + String(lastNum + 1).padStart(5, "0")
    }

    const bookValue = body.purchase_amount - (body.salvage_value || 0)

    const result: any = await query(
      `INSERT INTO fixed_assets 
       (company_id, asset_code, asset_name, category_id, description,
        purchase_date, purchase_amount, salvage_value, useful_life_years,
        depreciation_method, accumulated_depreciation, book_value,
        location, serial_number, status, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, 'active', ?)`,
      [
        user.company_id,
        assetCode,
        body.asset_name,
        body.category_id,
        body.description || null,
        body.purchase_date,
        body.purchase_amount,
        body.salvage_value || 0,
        body.useful_life_years || 5,
        body.depreciation_method || "straight_line",
        bookValue,
        body.location || null,
        body.serial_number || null,
        user.id,
      ],
    )

    return NextResponse.json({ id: result.insertId }, { status: 201 })
  } catch (error) {
    console.error("Error creating asset:", error)
    return NextResponse.json({ error: "Failed to create asset" }, { status: 500 })
  }
}
