import { type NextRequest, NextResponse } from "next/server"
import { query } from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    const sessionData = request.cookies.get("auth-session")?.value

    if (!sessionData) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const user = JSON.parse(sessionData)
    const categories = await query(
      `SELECT id, category_name, description, useful_life_years,
              depreciation_method, depreciation_rate
       FROM asset_categories 
       WHERE company_id = ?
       ORDER BY category_name`,
      [user.company_id],
    )

    return NextResponse.json({ categories })
  } catch (error) {
    console.error("Error fetching categories:", error)
    return NextResponse.json({ error: "Failed to fetch categories" }, { status: 500 })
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

    const result: any = await query(
      `INSERT INTO asset_categories 
       (company_id, category_name, description, useful_life_years,
        depreciation_method, depreciation_rate)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        user.company_id,
        body.category_name,
        body.description || null,
        body.useful_life_years || 5,
        body.depreciation_method || "straight_line",
        body.depreciation_rate || null,
      ],
    )

    return NextResponse.json({ id: result.insertId }, { status: 201 })
  } catch (error) {
    console.error("Error creating category:", error)
    return NextResponse.json({ error: "Failed to create category" }, { status: 500 })
  }
}
