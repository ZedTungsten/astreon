"use client"

import { useEffect, useState } from "react"
import { Sidebar } from "@/components/layout/sidebar"
import Link from "next/link"

interface Invoice {
  id: number
  invoice_number: string
  customer_name: string
  invoice_date: string
  due_date: string
  total_amount: number
  payment_status: string
  invoice_status: string
}

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchInvoices()
  }, [])

  const fetchInvoices = async () => {
    try {
      const response = await fetch("/api/ar/invoices")
      if (response.ok) {
        const data = await response.json()
        setInvoices(data.invoices)
      }
    } catch (error) {
      console.error("Error fetching invoices:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const getStatusBadge = (status: string) => {
    const colors: any = {
      unpaid: "bg-red-100 text-red-800",
      partially_paid: "bg-yellow-100 text-yellow-800",
      paid: "bg-green-100 text-green-800",
      overdue: "bg-red-200 text-red-900",
    }
    return colors[status] || "bg-gray-100 text-gray-800"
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
            <h1 className="text-4xl font-bold text-slate-900">Invoices</h1>
            <p className="text-slate-600 mt-1">Sales invoices to customers</p>
          </div>
          <Link
            href="/ar/invoices/create"
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-semibold transition"
          >
            New Invoice
          </Link>
        </div>

        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="w-full">
            <thead className="bg-slate-100 border-b-2 border-slate-300">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Invoice Number</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Customer</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Invoice Date</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">Due Date</th>
                <th className="px-6 py-3 text-right text-sm font-semibold text-slate-900">Amount</th>
                <th className="px-6 py-3 text-center text-sm font-semibold text-slate-900">Payment Status</th>
                <th className="px-6 py-3 text-center text-sm font-semibold text-slate-900">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {invoices.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-slate-500">
                    No invoices found
                  </td>
                </tr>
              ) : (
                invoices.map((invoice) => (
                  <tr key={invoice.id} className="hover:bg-slate-50 transition">
                    <td className="px-6 py-4 font-mono text-sm font-semibold text-blue-600">
                      <Link href={`/ar/invoices/${invoice.id}`}>{invoice.invoice_number}</Link>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-900">{invoice.customer_name}</td>
                    <td className="px-6 py-4 text-sm text-slate-600">
                      {new Date(invoice.invoice_date).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">
                      {new Date(invoice.due_date).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-right text-sm font-semibold text-slate-900">
                      ${Number(invoice.total_amount || 0).toFixed(2)}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span
                        className={`text-xs font-semibold px-2 py-1 rounded ${getStatusBadge(invoice.payment_status)}`}
                      >
                        {invoice.payment_status.replace("_", " ").toUpperCase()}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <Link
                        href={`/ar/invoices/${invoice.id}`}
                        className="text-blue-600 hover:text-blue-800 text-sm font-semibold"
                      >
                        View
                      </Link>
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
