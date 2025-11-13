"use client"

import { useEffect, useState } from "react"
import { Sidebar } from "@/components/layout/sidebar"

interface DepreciationSummary {
  category_name: string
  total_assets: number
  total_cost: number
  total_depreciation: number
  total_book_value: number
}

export default function DepreciationPage() {
  const [summaries, setSummaries] = useState<DepreciationSummary[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [totalCost, setTotalCost] = useState(0)
  const [totalDepreciation, setTotalDepreciation] = useState(0)
  const [totalBookValue, setTotalBookValue] = useState(0)

  useEffect(() => {
    fetchDepreciation()
  }, [])

  const fetchDepreciation = async () => {
    try {
      const response = await fetch("/api/fa/depreciation")
      if (response.ok) {
        const data = await response.json()
        setSummaries(data.summaries)

        let cost = 0,
          depreciation = 0,
          bookValue = 0
        data.summaries.forEach((s: any) => {
          cost += s.total_cost || 0
          depreciation += s.total_depreciation || 0
          bookValue += s.total_book_value || 0
        })

        setTotalCost(cost)
        setTotalDepreciation(depreciation)
        setTotalBookValue(bookValue)
      }
    } catch (error) {
      console.error("Error fetching depreciation:", error)
    } finally {
      setIsLoading(false)
    }
  }

  if (isLoading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>
  }

  return (
    <div className="flex">
      <Sidebar userRole="manager" />
      <main className="flex-1 p-8 bg-slate-50">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900">Depreciation Report</h1>
          <p className="text-slate-600 mt-1">Asset depreciation summary by category</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg p-6 shadow">
            <h3 className="text-sm font-semibold text-slate-600 mb-2">Total Asset Cost</h3>
            <p className="text-3xl font-bold text-blue-600">${Number(totalCost || 0).toFixed(2)}</p>
          </div>

          <div className="bg-white rounded-lg p-6 shadow">
            <h3 className="text-sm font-semibold text-slate-600 mb-2">Total Depreciation</h3>
            <p className="text-3xl font-bold text-orange-600">${Number(totalDepreciation || 0).toFixed(2)}</p>
          </div>

          <div className="bg-white rounded-lg p-6 shadow">
            <h3 className="text-sm font-semibold text-slate-600 mb-2">Total Book Value</h3>
            <p className="text-3xl font-bold text-green-600">${Number(totalBookValue || 0).toFixed(2)}</p>
          </div>

          <div className="bg-white rounded-lg p-6 shadow">
            <h3 className="text-sm font-semibold text-slate-600 mb-2">Depreciation Rate</h3>
            <p className="text-3xl font-bold text-purple-600">
              {totalCost > 0 ? ((totalDepreciation / totalCost) * 100).toFixed(1) : 0}%
            </p>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="w-full">
            <thead className="bg-slate-100 border-b-2 border-slate-300">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Category</th>
                <th className="px-6 py-3 text-center text-sm font-semibold text-slate-900">Total Assets</th>
                <th className="px-6 py-3 text-right text-sm font-semibold text-slate-900">Total Cost</th>
                <th className="px-6 py-3 text-right text-sm font-semibold text-slate-900">Accumulated Dep.</th>
                <th className="px-6 py-3 text-right text-sm font-semibold text-slate-900">Book Value</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {summaries.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-slate-500">
                    No assets found
                  </td>
                </tr>
              ) : (
                <>
                  {summaries.map((summary, index) => (
                    <tr key={index} className="hover:bg-slate-50 transition">
                      <td className="px-6 py-4 text-sm font-semibold text-slate-900">{summary.category_name}</td>
                      <td className="px-6 py-4 text-center text-sm text-slate-900">{summary.total_assets}</td>
                      <td className="px-6 py-4 text-right text-sm font-semibold text-slate-900">
                        ${Number(summary.total_cost || 0).toFixed(2)}
                      </td>
                      <td className="px-6 py-4 text-right text-sm font-semibold text-orange-600">
                        ${Number(summary.total_depreciation || 0).toFixed(2)}
                      </td>
                      <td className="px-6 py-4 text-right text-sm font-semibold text-green-600">
                        ${Number(summary.total_book_value || 0).toFixed(2)}
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-slate-100 font-bold border-t-2 border-slate-300">
                    <td colSpan={2} className="px-6 py-4 text-slate-900">
                      TOTAL
                    </td>
                    <td className="px-6 py-4 text-right text-slate-900">${Number(totalCost || 0).toFixed(2)}</td>
                    <td className="px-6 py-4 text-right text-slate-900">${Number(totalDepreciation || 0).toFixed(2)}</td>
                    <td className="px-6 py-4 text-right text-slate-900">${Number(totalBookValue || 0).toFixed(2)}</td>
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
