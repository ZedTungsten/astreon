"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Card } from "@/components/ui/card"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts"

interface DashboardStats {
  totalRevenue: number
  totalExpenses: number
  netIncome: number
  accountsReceivable: number
  accountsPayable: number
  fixedAssets: number
}

export default function DashboardPage() {
  const router = useRouter()
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await fetch("/api/auth/user")
        if (!response.ok) {
          router.push("/login")
          return
        }

        // Fetch dashboard stats
        const statsResponse = await fetch("/api/dashboard/stats")
        if (statsResponse.ok) {
          const data = await statsResponse.json()
          setStats(data)
        }
      } catch (err) {
        console.error("[v0] Dashboard error:", err)
        setError("Failed to load dashboard")
      } finally {
        setLoading(false)
      }
    }

    checkAuth()
  }, [router])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <Card className="p-6 text-center">
          <p className="text-destructive font-semibold">{error}</p>
        </Card>
      </div>
    )
  }

  const chartData = [
    { month: "Jan", revenue: 4000, expenses: 2400 },
    { month: "Feb", revenue: 3000, expenses: 1398 },
    { month: "Mar", revenue: 2000, expenses: 9800 },
    { month: "Apr", revenue: 2780, expenses: 3908 },
    { month: "May", revenue: 1890, expenses: 4800 },
    { month: "Jun", revenue: 2390, expenses: 3800 },
  ]

  const balanceData = [
    { name: "Assets", value: stats?.fixedAssets || 0 },
    { name: "Liabilities", value: stats?.accountsPayable || 0 },
    { name: "Equity", value: stats?.netIncome || 0 },
  ]

  const COLORS = ["#3b82f6", "#ef4444", "#10b981"]

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-2">Dashboard</h1>
          <p className="text-muted-foreground">Welcome to your accounting system</p>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="p-6 bg-card border-border">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-muted-foreground font-medium">Total Revenue</p>
                <p className="text-3xl font-bold text-foreground mt-2">
                  ${(stats?.totalRevenue || 0).toLocaleString("en-US", { minimumFractionDigits: 2 })}
                </p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <span className="text-xl">📈</span>
              </div>
            </div>
          </Card>

          <Card className="p-6 bg-card border-border">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-muted-foreground font-medium">Total Expenses</p>
                <p className="text-3xl font-bold text-foreground mt-2">
                  ${(stats?.totalExpenses || 0).toLocaleString("en-US", { minimumFractionDigits: 2 })}
                </p>
              </div>
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                <span className="text-xl">💸</span>
              </div>
            </div>
          </Card>

          <Card className="p-6 bg-card border-border">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-muted-foreground font-medium">Net Income</p>
                <p
                  className={`text-3xl font-bold mt-2 ${(stats?.netIncome || 0) >= 0 ? "text-green-600" : "text-red-600"}`}
                >
                  ${(stats?.netIncome || 0).toLocaleString("en-US", { minimumFractionDigits: 2 })}
                </p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <span className="text-xl">✓</span>
              </div>
            </div>
          </Card>
        </div>

        {/* AR and AP Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <Card className="p-6 bg-card border-border">
            <h2 className="text-lg font-semibold text-foreground mb-4">Accounts Receivable</h2>
            <p className="text-2xl font-bold text-blue-600 mb-2">
              ${(stats?.accountsReceivable || 0).toLocaleString("en-US", { minimumFractionDigits: 2 })}
            </p>
            <p className="text-sm text-muted-foreground">Outstanding customer invoices</p>
          </Card>

          <Card className="p-6 bg-card border-border">
            <h2 className="text-lg font-semibold text-foreground mb-4">Accounts Payable</h2>
            <p className="text-2xl font-bold text-orange-600 mb-2">
              ${(stats?.accountsPayable || 0).toLocaleString("en-US", { minimumFractionDigits: 2 })}
            </p>
            <p className="text-sm text-muted-foreground">Outstanding vendor bills</p>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-6 bg-card border-border">
            <h2 className="text-lg font-semibold text-foreground mb-4">Revenue vs Expenses</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis stroke="var(--muted-foreground)" />
                <YAxis stroke="var(--muted-foreground)" />
                <Tooltip />
                <Legend />
                <Bar dataKey="revenue" fill="#3b82f6" name="Revenue" />
                <Bar dataKey="expenses" fill="#ef4444" name="Expenses" />
              </BarChart>
            </ResponsiveContainer>
          </Card>

          <Card className="p-6 bg-card border-border">
            <h2 className="text-lg font-semibold text-foreground mb-4">Financial Position</h2>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={balanceData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: $${value.toLocaleString()}`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {COLORS.map((color, index) => (
                    <Cell key={`cell-${index}`} fill={color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => `$${value.toLocaleString()}`} />
              </PieChart>
            </ResponsiveContainer>
          </Card>
        </div>

        {/* Quick Links */}
        <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="p-4 cursor-pointer hover:bg-primary/5 transition-colors border-border">
            <p className="font-semibold text-foreground text-sm">GL Entries</p>
            <p className="text-xs text-muted-foreground mt-1">Journal entries</p>
          </Card>
          <Card className="p-4 cursor-pointer hover:bg-primary/5 transition-colors border-border">
            <p className="font-semibold text-foreground text-sm">Vendor Bills</p>
            <p className="text-xs text-muted-foreground mt-1">Accounts payable</p>
          </Card>
          <Card className="p-4 cursor-pointer hover:bg-primary/5 transition-colors border-border">
            <p className="font-semibold text-foreground text-sm">Customer Invoices</p>
            <p className="text-xs text-muted-foreground mt-1">Accounts receivable</p>
          </Card>
          <Card className="p-4 cursor-pointer hover:bg-primary/5 transition-colors border-border">
            <p className="font-semibold text-foreground text-sm">Fixed Assets</p>
            <p className="text-xs text-muted-foreground mt-1">Asset management</p>
          </Card>
        </div>
      </div>
    </div>
  )
}
