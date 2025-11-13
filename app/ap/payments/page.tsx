"use client"

import { useEffect, useState } from "react"
import { Sidebar } from "@/components/layout/sidebar"

interface Payment {
  id: number
  payment_number: string
  bill_number: string
  vendor_name: string
  payment_date: string
  amount: number
  payment_method: string
}

export default function PaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)

  useEffect(() => {
    fetchPayments()
  }, [])

  const fetchPayments = async () => {
    try {
      const response = await fetch("/api/ap/payments")
      if (response.ok) {
        const data = await response.json()
        setPayments(data.payments)
      }
    } catch (error) {
      console.error("Error fetching payments:", error)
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
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-slate-900">Payments</h1>
            <p className="text-slate-600 mt-1">Payments to vendors</p>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-semibold transition"
          >
            {showForm ? "Cancel" : "Record Payment"}
          </button>
        </div>

        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="w-full">
            <thead className="bg-slate-100 border-b-2 border-slate-300">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Payment #</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Bill #</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Vendor</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Payment Date</th>
                <th className="px-6 py-3 text-right text-sm font-semibold text-slate-900">Amount</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Method</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {payments.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-slate-500">
                    No payments found
                  </td>
                </tr>
              ) : (
                payments.map((payment) => (
                  <tr key={payment.id} className="hover:bg-slate-50 transition">
                    <td className="px-6 py-4 font-mono text-sm font-semibold text-blue-600">
                      {payment.payment_number}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-900">{payment.bill_number}</td>
                    <td className="px-6 py-4 text-sm text-slate-900">{payment.vendor_name}</td>
                    <td className="px-6 py-4 text-sm text-slate-600">
                      {new Date(payment.payment_date).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-right text-sm font-semibold text-green-600">
                      ${Number(payment.amount || 0).toFixed(2)}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600 capitalize">
                      {payment.payment_method.replace("_", " ")}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  )
}
