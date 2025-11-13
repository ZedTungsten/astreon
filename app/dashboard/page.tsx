"use client"

import { useEffect, useState } from "react"
import { Sidebar } from "@/components/layout/sidebar"

interface User {
  id: number
  email: string
  first_name?: string
  role: "admin" | "manager" | "accountant"
}

export default function DashboardPage() {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await fetch("/api/auth/user")
        if (response.ok) {
          const data = await response.json()
          setUser(data.user)
        }
      } catch (error) {
        console.error("Error fetching user:", error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchUser()
  }, [])

  if (isLoading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>
  }

  if (!user) {
    return <div>Error loading user data</div>
  }

  return (
    <div className="flex">
      <Sidebar userRole={user.role} />
      <main className="flex-1 p-8 bg-slate-50">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">Dashboard</h1>
          <p className="text-slate-600">Welcome back, {user.first_name || user.email}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {/* Key Metrics */}
          <div className="bg-white rounded-lg p-6 shadow">
            <h3 className="text-sm font-semibold text-slate-600 mb-2">Total Receivables</h3>
            <p className="text-3xl font-bold text-blue-600">$0.00</p>
            <p className="text-xs text-slate-500 mt-2">From invoices</p>
          </div>

          <div className="bg-white rounded-lg p-6 shadow">
            <h3 className="text-sm font-semibold text-slate-600 mb-2">Total Payables</h3>
            <p className="text-3xl font-bold text-red-600">$0.00</p>
            <p className="text-xs text-slate-500 mt-2">To vendors</p>
          </div>

          <div className="bg-white rounded-lg p-6 shadow">
            <h3 className="text-sm font-semibold text-slate-600 mb-2">Fixed Assets</h3>
            <p className="text-3xl font-bold text-green-600">$0.00</p>
            <p className="text-xs text-slate-500 mt-2">Total assets</p>
          </div>

          <div className="bg-white rounded-lg p-6 shadow">
            <h3 className="text-sm font-semibold text-slate-600 mb-2">GL Accounts</h3>
            <p className="text-3xl font-bold text-purple-600">0</p>
            <p className="text-xs text-slate-500 mt-2">Active accounts</p>
          </div>
        </div>

        <div className="mt-8 bg-white rounded-lg p-6 shadow">
          <h2 className="text-xl font-bold text-slate-900 mb-4">Recent Activity</h2>
          <p className="text-slate-600">No recent activity yet. Start by creating accounts or invoices.</p>
        </div>
      </main>
    </div>
  )
}
