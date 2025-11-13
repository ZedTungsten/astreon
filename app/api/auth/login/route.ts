import { type NextRequest, NextResponse } from "next/server"
import { authenticateUser } from "@/lib/auth"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, password, companyId } = body

    console.log("[v0] Login attempt:", { email, companyId })

    if (!email || !password || !companyId) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const user = await authenticateUser(email, password, Number.parseInt(companyId))

    console.log("[v0] Authentication result:", { userFound: !!user, email })

    if (!user) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 })
    }

    const response = NextResponse.json({ success: true, user }, { status: 200 })

    response.cookies.set("auth-session", JSON.stringify(user), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 86400 * 7,
    })

    return response
  } catch (error) {
    console.error("[v0] Login error:", error)
    return NextResponse.json({ error: "Authentication failed" }, { status: 500 })
  }
}
