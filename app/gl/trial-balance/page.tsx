"use client"

import { useEffect, useState } from "react"
import { Sidebar } from "@/components/layout/sidebar"

interface TrialBalanceItem {
  account_number: string
  account_name: string
  account_type: string
  total_debit: number
  total_credit: number
}

export default function TrialBalancePage() {
  const [items, setItems] = useState<TrialBalanceItem[]>([])
  const [asOfDate, setAsOfDate] = useState(new Date().toISOString().split("T")[0])
  const [isLoading, setIsLoading] = useState(true)
  const [totalDebit, setTotalDebit] = useState(0)
  const [totalCredit, setTotalCredit] = useState(0)

  useEffect(() => {
    fetchTrialBalance()
  }, [asOfDate])

  const fetchTrialBalance = async () => {
    setIsLoading(true)
    try {
      const response = await fetch(`/api/gl/trial-balance?date=${asOfDate}`)
      if (response.ok) {
        const data = await response.json()
        setItems(data.items)

        const debit = data.items.reduce((sum: number, item: any) => sum + (item.total_debit || 0), 0)
        const credit = data.items.reduce((sum: number, item: any) => sum + (item.total_credit || 0), 0)

        setTotalDebit(debit)
        setTotalCredit(credit)
      }
    } catch (error) {
      console.error("Error fetching trial balance:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const getAccountTypeColor = (type: string) => {
    const colors: any = {
      asset: "bg-blue-100 text-blue-800",
      liability: "bg-red-100 text-red-800",
      equity: "bg-purple-100 text-purple-800",
      income: "bg-green-100 text-green-800",
      expense: "bg-orange-100 text-orange-800",
    }
    return colors[type] || "bg-gray-100 text-gray-800"
  }

  if (isLoading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>
  }

  return (
    <div className="flex">
      <Sidebar userRole="manager" />
      <main className="flex-1 p-8 bg-slate-50">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900">Trial Balance</h1>
          <p className="text-slate-600 mt-1">Verify balance of debit and credit accounts</p>
        </div>

        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <label className="block text-sm font-semibold text-slate-700 mb-2">As of Date</label>
          <input
            type="date"
            value={asOfDate}
            onChange={(e) => setAsOfDate(e.target.value)}
            className="px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="w-full">
            <thead className="bg-slate-100 border-b-2 border-slate-300">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Account Number</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Account Name</th>
                <th className="px-6 py-3 text-center text-sm font-semibold text-slate-900">Type</th>
                <th className="px-6 py-3 text-right text-sm font-semibold text-slate-900">Debit</th>
                <th className="px-6 py-3 text-right text-sm font-semibold text-slate-900">Credit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {items.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-slate-500">
                    No accounts found
                  </td>
                </tr>
              ) : (
                <>
                  {items.map((item, index) => (
                    <tr key={index} className="hover:bg-slate-50 transition">
                      <td className="px-6 py-4 font-mono text-sm text-slate-900">{item.account_number}</td>
                      <td className="px-6 py-4 text-sm text-slate-900">{item.account_name}</td>
                      <td className="px-6 py-4 text-center">
                        <span
                          className={`text-xs font-semibold px-2 py-1 rounded ${getAccountTypeColor(item.account_type)}`}
                        >
                          {item.account_type}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right text-sm font-semibold text-slate-900">
                        {item.total_debit > 0 ? `$${Number(item.total_debit || 0).toFixed(2)}` : "-"}
                      </td>
                      <td className="px-6 py-4 text-right text-sm font-semibold text-slate-900">
                        {item.total_credit > 0 ? `$${Number(item.total_credit || 0).toFixed(2)}` : "-"}
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-slate-100 font-bold border-t-2 border-slate-300">
                    <td colSpan={3} className="px-6 py-4 text-slate-900">
                      TOTAL
                    </td>
                    <td className="px-6 py-4 text-right text-slate-900">${Number(totalDebit || 0).toFixed(2)}</td>
                    <td className="px-6 py-4 text-right text-slate-900">${Number(totalCredit || 0).toFixed(2)}</td>
                  </tr>
                  <tr className={totalDebit === totalCredit ? "bg-green-50" : "bg-red-50"}>
                    <td colSpan={5} className="px-6 py-4 text-center font-semibold">
                      {totalDebit === totalCredit ? (
                        <span className="text-green-700">✓ Trial Balance is Balanced</span>
                      ) : (
                        <span className="text-red-700">✗ Trial Balance is NOT Balanced</span>
                      )}
                    </td>
                  </tr>
                </>
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  )
}
