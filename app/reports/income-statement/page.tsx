"use client"

import { useEffect, useState } from "react"
import { Sidebar } from "@/components/layout/sidebar"

interface IncomeStatement {
  incomeAccounts: any[]
  expenseAccounts: any[]
  totalIncome: number
  totalExpenses: number
  netIncome: number
}

export default function IncomeStatementPage() {
  const [statement, setStatement] = useState<IncomeStatement | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [startDate, setStartDate] = useState("2024-01-01")
  const [endDate, setEndDate] = useState(new Date().toISOString().split("T")[0])

  useEffect(() => {
    fetchStatement()
  }, [startDate, endDate])

  const fetchStatement = async () => {
    setIsLoading(true)
    try {
      const response = await fetch(`/api/reports/income-statement?start=${startDate}&end=${endDate}`)
      if (response.ok) {
        const data = await response.json()
        setStatement(data)
      }
    } catch (error) {
      console.error("Error fetching statement:", error)
    } finally {
      setIsLoading(false)
    }
  }

  if (isLoading || !statement) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>
  }

  return (
    <div className="flex">
      <Sidebar userRole="manager" />
      <main className="flex-1 p-8 bg-slate-50">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900">Income Statement</h1>
          <p className="text-slate-600 mt-1">Period Profit & Loss Report</p>
        </div>

        <div className="bg-white rounded-lg p-6 shadow mb-8 flex gap-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Start Date</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">End Date</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b-2 border-slate-300">
            <h2 className="text-2xl font-bold text-slate-900 text-center">REVENUE</h2>
          </div>

          <div className="p-6 border-b border-slate-200">
            {statement.incomeAccounts.length === 0 ? (
              <p className="text-slate-500 text-center py-4">No revenue accounts found</p>
            ) : (
              statement.incomeAccounts.map((acc, index) => (
                <div
                  key={index}
                  className="flex justify-between items-center py-2 border-b border-slate-100 last:border-b-0"
                >
                  <span className="text-slate-700">{acc.account_name}</span>
                  <span className="font-mono font-semibold text-slate-900">${(acc.total || 0).toFixed(2)}</span>
                </div>
              ))
            )}
          </div>

          <div className="p-6 bg-slate-50 border-b border-slate-200">
            <div className="flex justify-between items-center font-bold">
              <span className="text-slate-900">Total Revenue</span>
              <span className="font-mono text-lg text-green-600">${Number(statement.totalIncome || 0).toFixed(2)}</span>
            </div>
          </div>

          <div className="p-6 border-b-2 border-slate-300">
            <h2 className="text-2xl font-bold text-slate-900 text-center">EXPENSES</h2>
          </div>

          <div className="p-6 border-b border-slate-200">
            {statement.expenseAccounts.length === 0 ? (
              <p className="text-slate-500 text-center py-4">No expense accounts found</p>
            ) : (
              statement.expenseAccounts.map((acc, index) => (
                <div
                  key={index}
                  className="flex justify-between items-center py-2 border-b border-slate-100 last:border-b-0"
                >
                  <span className="text-slate-700">{acc.account_name}</span>
                  <span className="font-mono font-semibold text-slate-900">${(acc.total || 0).toFixed(2)}</span>
                </div>
              ))
            )}
          </div>

          <div className="p-6 bg-slate-50 border-b border-slate-200">
            <div className="flex justify-between items-center font-bold">
              <span className="text-slate-900">Total Expenses</span>
              <span className="font-mono text-lg text-red-600">${Number(statement.totalExpenses || 0).toFixed(2)}</span>
            </div>
          </div>

          <div className="p-6 bg-blue-50 border-t-2 border-slate-300">
            <div className="flex justify-between items-center">
              <span className="text-2xl font-bold text-slate-900">NET INCOME</span>
              <span
                className={`font-mono text-2xl font-bold ${Number(statement.netIncome || 0) >= 0 ? "text-green-600" : "text-red-600"}`}
              >
                ${Number(statement.netIncome || 0).toFixed(2)}
              </span>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
