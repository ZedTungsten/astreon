"use client"

import { useEffect, useState } from "react"
import { Sidebar } from "@/components/layout/sidebar"

interface AgingReport {
  vendor_code: string
  vendor_name: string
  invoice_count: number
  total_amount: number
  over_90_days: number
  days_61_90: number
  days_31_60: number
  days_1_30: number
  not_due: number
}

export default function AgingAPPage() {
  const [data, setData] = useState<AgingReport[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [asOfDate, setAsOfDate] = useState(new Date().toISOString().split("T")[0])

  useEffect(() => {
    fetchReport()
  }, [asOfDate])

  const fetchReport = async () => {
    setIsLoading(true)
    try {
      const response = await fetch(`/api/reports/aging-ap?date=${asOfDate}`)
      if (response.ok) {
        const result = await response.json()
        setData(result.data)
      }
    } catch (error) {
      console.error("Error fetching report:", error)
    } finally {
      setIsLoading(false)
    }
  }

  if (isLoading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>
  }

  const totals = data.reduce(
    (sum, item) => ({
      total_amount: sum.total_amount + (item.total_amount || 0),
      over_90_days: sum.over_90_days + (item.over_90_days || 0),
      days_61_90: sum.days_61_90 + (item.days_61_90 || 0),
      days_31_60: sum.days_31_60 + (item.days_31_60 || 0),
      days_1_30: sum.days_1_30 + (item.days_1_30 || 0),
      not_due: sum.not_due + (item.not_due || 0),
    }),
    {
      total_amount: 0,
      over_90_days: 0,
      days_61_90: 0,
      days_31_60: 0,
      days_1_30: 0,
      not_due: 0,
    },
  )

  return (
    <div className="flex">
      <Sidebar userRole="manager" />
      <main className="flex-1 p-8 bg-slate-50">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900">Accounts Payable Aging Report</h1>
          <p className="text-slate-600 mt-1">Outstanding vendor invoices by age</p>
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

        <div className="bg-white rounded-lg shadow overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-100 border-b-2 border-slate-300">
              <tr>
                <th className="px-4 py-3 text-left font-semibold text-slate-900">Vendor</th>
                <th className="px-4 py-3 text-center font-semibold text-slate-900">Count</th>
                <th className="px-4 py-3 text-right font-semibold text-slate-900">Total</th>
                <th className="px-4 py-3 text-right font-semibold text-slate-900 bg-red-50">Over 90 Days</th>
                <th className="px-4 py-3 text-right font-semibold text-slate-900 bg-orange-50">61-90 Days</th>
                <th className="px-4 py-3 text-right font-semibold text-slate-900 bg-yellow-50">31-60 Days</th>
                <th className="px-4 py-3 text-right font-semibold text-slate-900 bg-blue-50">1-30 Days</th>
                <th className="px-4 py-3 text-right font-semibold text-slate-900 bg-green-50">Not Due</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {data.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-slate-500">
                    No outstanding invoices
                  </td>
                </tr>
              ) : (
                <>
                  {data.map((item, index) => (
                    <tr key={index} className="hover:bg-slate-50 transition">
                      <td className="px-4 py-3 text-slate-900 font-medium">{item.vendor_name}</td>
                      <td className="px-4 py-3 text-center text-slate-600">{item.invoice_count}</td>
                      <td className="px-4 py-3 text-right text-slate-900 font-semibold">
                        ${(item.total_amount || 0).toFixed(2)}
                      </td>
                      <td className="px-4 py-3 text-right text-red-600 font-semibold bg-red-50">
                        ${(item.over_90_days || 0).toFixed(2)}
                      </td>
                      <td className="px-4 py-3 text-right text-orange-600 font-semibold bg-orange-50">
                        ${(item.days_61_90 || 0).toFixed(2)}
                      </td>
                      <td className="px-4 py-3 text-right text-yellow-600 font-semibold bg-yellow-50">
                        ${(item.days_31_60 || 0).toFixed(2)}
                      </td>
                      <td className="px-4 py-3 text-right text-blue-600 font-semibold bg-blue-50">
                        ${(item.days_1_30 || 0).toFixed(2)}
                      </td>
                      <td className="px-4 py-3 text-right text-green-600 font-semibold bg-green-50">
                        ${(item.not_due || 0).toFixed(2)}
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-slate-100 font-bold border-t-2 border-slate-300">
                    <td colSpan={2} className="px-4 py-3 text-slate-900">
                      TOTAL
                    </td>
                    <td className="px-4 py-3 text-right text-slate-900">${Number(totals.total_amount || 0).toFixed(2)}</td>
                    <td className="px-4 py-3 text-right text-red-900 bg-red-100">${Number(totals.over_90_days || 0).toFixed(2)}</td>
                    <td className="px-4 py-3 text-right text-orange-900 bg-orange-100">
                      ${Number(totals.days_61_90 || 0).toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-right text-yellow-900 bg-yellow-100">
                      ${Number(totals.days_31_60 || 0).toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-right text-blue-900 bg-blue-100">${Number(totals.days_1_30 || 0).toFixed(2)}</td>
                    <td className="px-4 py-3 text-right text-green-900 bg-green-100">${Number(totals.not_due || 0).toFixed(2)}</td>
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
