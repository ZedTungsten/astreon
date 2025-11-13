"use client"

import { useEffect, useState } from "react"
import { Sidebar } from "@/components/layout/sidebar"

interface BalanceSheet {
  assetAccounts: any[]
  liabilityAccounts: any[]
  equityAccounts: any[]
  totalAssets: number
  totalLiabilities: number
  totalEquity: number
}

export default function BalanceSheetPage() {
  const [sheet, setSheet] = useState<BalanceSheet | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [asOfDate, setAsOfDate] = useState(new Date().toISOString().split("T")[0])

  useEffect(() => {
    fetchSheet()
  }, [asOfDate])

  const fetchSheet = async () => {
    setIsLoading(true)
    try {
      const response = await fetch(`/api/reports/balance-sheet?date=${asOfDate}`)
      if (response.ok) {
        const data = await response.json()
        setSheet(data)
      }
    } catch (error) {
      console.error("Error fetching sheet:", error)
    } finally {
      setIsLoading(false)
    }
  }

  if (isLoading || !sheet) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>
  }

  return (
    <div className="flex">
      <Sidebar userRole="manager" />
      <main className="flex-1 p-8 bg-slate-50">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900">Balance Sheet</h1>
          <p className="text-slate-600 mt-1">Financial Position Report</p>
        </div>

        <div className="bg-white rounded-lg p-6 shadow mb-8">
          <label className="block text-sm font-semibold text-slate-700 mb-2">As of Date</label>
          <input
            type="date"
            value={asOfDate}
            onChange={(e) => setAsOfDate(e.target.value)}
            className="px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Assets and Liabilities + Equity */}
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="p-6 border-b-2 border-slate-300 bg-blue-50">
              <h2 className="text-2xl font-bold text-slate-900">ASSETS</h2>
            </div>

            <div className="p-6">
              {sheet.assetAccounts.map((acc, index) => (
                <div
                  key={index}
                  className="flex justify-between items-center py-2 border-b border-slate-100 last:border-b-0"
                >
                  <span className="text-slate-700">{acc.account_name}</span>
                  <span className="font-mono font-semibold text-slate-900">${(acc.balance || 0).toFixed(2)}</span>
                </div>
              ))}
            </div>

            <div className="p-6 bg-blue-50 border-t border-slate-300">
              <div className="flex justify-between items-center font-bold">
                <span className="text-slate-900">TOTAL ASSETS</span>
                <span className="font-mono text-lg text-blue-600">${Number(sheet.totalAssets || 0).toFixed(2)}</span>
              </div>
            </div>
          </div>

          <div>
            {/* Liabilities */}
            <div className="bg-white rounded-lg shadow overflow-hidden mb-8">
              <div className="p-6 border-b-2 border-slate-300 bg-red-50">
                <h2 className="text-2xl font-bold text-slate-900">LIABILITIES</h2>
              </div>

              <div className="p-6">
                {sheet.liabilityAccounts.map((acc, index) => (
                  <div
                    key={index}
                    className="flex justify-between items-center py-2 border-b border-slate-100 last:border-b-0"
                  >
                    <span className="text-slate-700">{acc.account_name}</span>
                    <span className="font-mono font-semibold text-slate-900">${(acc.balance || 0).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <div className="p-6 bg-red-50 border-t border-slate-300">
                <div className="flex justify-between items-center font-bold">
                  <span className="text-slate-900">TOTAL LIABILITIES</span>
                  <span className="font-mono text-lg text-red-600">${Number(sheet.totalLiabilities || 0).toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* Equity */}
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <div className="p-6 border-b-2 border-slate-300 bg-purple-50">
                <h2 className="text-2xl font-bold text-slate-900">EQUITY</h2>
              </div>

              <div className="p-6">
                {sheet.equityAccounts.map((acc, index) => (
                  <div
                    key={index}
                    className="flex justify-between items-center py-2 border-b border-slate-100 last:border-b-0"
                  >
                    <span className="text-slate-700">{acc.account_name}</span>
                    <span className="font-mono font-semibold text-slate-900">${(acc.balance || 0).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <div className="p-6 bg-purple-50 border-t border-slate-300">
                <div className="flex justify-between items-center font-bold">
                  <span className="text-slate-900">TOTAL EQUITY</span>
                  <span className="font-mono text-lg text-purple-600">${Number(sheet.totalEquity || 0).toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 bg-slate-100 rounded-lg p-6">
          <div className="flex justify-between items-center font-bold text-lg">
            <span className="text-slate-900">TOTAL LIABILITIES & EQUITY</span>
            <span className="font-mono text-slate-900">${(sheet.totalLiabilities + sheet.totalEquity).toFixed(2)}</span>
          </div>
          <div
            className={`mt-2 text-center font-semibold ${sheet.totalAssets === sheet.totalLiabilities + sheet.totalEquity ? "text-green-600" : "text-red-600"}`}
          >
            {sheet.totalAssets === sheet.totalLiabilities + sheet.totalEquity ? "✓ Balanced" : "✗ Not Balanced"}
          </div>
        </div>
      </main>
    </div>
  )
}
