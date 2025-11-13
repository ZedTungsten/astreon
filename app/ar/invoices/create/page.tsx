"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Sidebar } from "@/components/layout/sidebar"
import Link from "next/link"

interface Customer {
  id: number
  customer_name: string
  customer_code: string
}

interface InvoiceItem {
  description: string
  quantity: number
  unit_price: number
  tax_rate: number
}

export default function CreateInvoicePage() {
  const router = useRouter()
  const [customers, setCustomers] = useState<Customer[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")

  const [formData, setFormData] = useState({
    customer_id: "",
    invoice_date: new Date().toISOString().split("T")[0],
    due_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    invoice_number: `INV-${Date.now()}`,
    notes: "",
  })

  const [items, setItems] = useState<InvoiceItem[]>([{ description: "", quantity: 1, unit_price: 0, tax_rate: 0 }])

  useEffect(() => {
    fetchCustomers()
  }, [])

  const fetchCustomers = async () => {
    try {
      const response = await fetch("/api/ar/customers")
      if (response.ok) {
        const data = await response.json()
        setCustomers(data.customers)
      }
    } catch (error) {
      console.error("Error fetching customers:", error)
    }
  }

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleItemChange = (index: number, field: string, value: string | number) => {
    const newItems = [...items]
    newItems[index] = { ...newItems[index], [field]: value }
    setItems(newItems)
  }

  const addItem = () => {
    setItems([...items, { description: "", quantity: 1, unit_price: 0, tax_rate: 0 }])
  }

  const removeItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index))
  }

  const calculateTotal = () => {
    return items.reduce((sum, item) => {
      const itemTotal = item.quantity * item.unit_price
      const tax = itemTotal * (item.tax_rate / 100)
      return sum + itemTotal + tax
    }, 0)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setIsLoading(true)

    if (!formData.customer_id) {
      setError("Please select a customer")
      setIsLoading(false)
      return
    }

    if (items.length === 0 || !items[0].description) {
      setError("Please add at least one line item")
      setIsLoading(false)
      return
    }

    try {
      const totalAmount = calculateTotal()
      const response = await fetch("/api/ar/invoices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_id: Number.parseInt(formData.customer_id),
          invoice_number: formData.invoice_number,
          invoice_date: formData.invoice_date,
          due_date: formData.due_date,
          total_amount: totalAmount,
          tax_amount: items.reduce((sum, item) => sum + item.quantity * item.unit_price * (item.tax_rate / 100), 0),
          notes: formData.notes,
          items,
        }),
      })

      if (response.ok) {
        router.push("/ar/invoices")
      } else {
        const error = await response.json()
        setError(error.message || "Failed to create invoice")
      }
    } catch (err) {
      setError("An error occurred while creating the invoice")
      console.error(err)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex">
      <Sidebar userRole="manager" />
      <main className="flex-1 p-8 bg-slate-50">
        <div className="mb-8">
          <Link href="/ar/invoices" className="text-blue-600 hover:text-blue-800 font-semibold">
            ← Back to Invoices
          </Link>
          <h1 className="text-4xl font-bold text-slate-900 mt-4">Create New Invoice</h1>
          <p className="text-slate-600 mt-1">Create and send invoices to customers</p>
        </div>

        <div className="bg-white rounded-lg shadow p-8">
          {error && <div className="mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Customer</label>
                <select
                  name="customer_id"
                  value={formData.customer_id}
                  onChange={handleFormChange}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="">Select a customer</option>
                  {customers.map((customer) => (
                    <option key={customer.id} value={customer.id}>
                      {customer.customer_name} ({customer.customer_code})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Invoice Number</label>
                <input
                  type="text"
                  name="invoice_number"
                  value={formData.invoice_number}
                  onChange={handleFormChange}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Invoice Date</label>
                <input
                  type="date"
                  name="invoice_date"
                  value={formData.invoice_date}
                  onChange={handleFormChange}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Due Date</label>
                <input
                  type="date"
                  name="due_date"
                  value={formData.due_date}
                  onChange={handleFormChange}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
            </div>

            <div className="mb-8">
              <h2 className="text-xl font-bold text-slate-900 mb-4">Line Items</h2>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse border border-slate-300">
                  <thead className="bg-slate-100">
                    <tr>
                      <th className="border border-slate-300 px-4 py-2 text-left font-semibold">Description</th>
                      <th className="border border-slate-300 px-4 py-2 text-right font-semibold">Quantity</th>
                      <th className="border border-slate-300 px-4 py-2 text-right font-semibold">Unit Price</th>
                      <th className="border border-slate-300 px-4 py-2 text-right font-semibold">Tax %</th>
                      <th className="border border-slate-300 px-4 py-2 text-right font-semibold">Total</th>
                      <th className="border border-slate-300 px-4 py-2 text-center font-semibold">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item, index) => {
                      const itemTotal = item.quantity * item.unit_price
                      const taxAmount = itemTotal * (item.tax_rate / 100)
                      const lineTotal = itemTotal + taxAmount

                      return (
                        <tr key={index}>
                          <td className="border border-slate-300 px-4 py-2">
                            <input
                              type="text"
                              value={item.description}
                              onChange={(e) => handleItemChange(index, "description", e.target.value)}
                              className="w-full px-2 py-1 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                              placeholder="Item description"
                              required
                            />
                          </td>
                          <td className="border border-slate-300 px-4 py-2">
                            <input
                              type="number"
                              value={item.quantity}
                              onChange={(e) =>
                                handleItemChange(index, "quantity", Number.parseInt(e.target.value) || 0)
                              }
                              className="w-full px-2 py-1 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                              min="1"
                              required
                            />
                          </td>
                          <td className="border border-slate-300 px-4 py-2">
                            <input
                              type="number"
                              value={item.unit_price}
                              onChange={(e) =>
                                handleItemChange(index, "unit_price", Number.parseFloat(e.target.value) || 0)
                              }
                              className="w-full px-2 py-1 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                              step="0.01"
                              min="0"
                              required
                            />
                          </td>
                          <td className="border border-slate-300 px-4 py-2">
                            <input
                              type="number"
                              value={item.tax_rate}
                              onChange={(e) =>
                                handleItemChange(index, "tax_rate", Number.parseFloat(e.target.value) || 0)
                              }
                              className="w-full px-2 py-1 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                              step="0.01"
                              min="0"
                              max="100"
                            />
                          </td>
                          <td className="border border-slate-300 px-4 py-2 text-right font-semibold">
                            ${lineTotal.toFixed(2)}
                          </td>
                          <td className="border border-slate-300 px-4 py-2 text-center">
                            <button
                              type="button"
                              onClick={() => removeItem(index)}
                              className="text-red-600 hover:text-red-800 font-semibold text-sm"
                            >
                              Remove
                            </button>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>

              <button
                type="button"
                onClick={addItem}
                className="mt-4 bg-slate-600 hover:bg-slate-700 text-white px-4 py-2 rounded-lg font-semibold transition"
              >
                + Add Item
              </button>
            </div>

            <div className="mb-8 flex justify-end">
              <div className="w-full md:w-96">
                <div className="flex justify-between mb-2 text-lg">
                  <span className="font-semibold">Total:</span>
                  <span className="font-bold text-blue-600">${calculateTotal().toFixed(2)}</span>
                </div>
              </div>
            </div>

            <div className="mb-8">
              <label className="block text-sm font-semibold text-slate-700 mb-2">Notes</label>
              <textarea
                name="notes"
                value={formData.notes}
                onChange={handleFormChange}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={4}
                placeholder="Additional notes or payment instructions"
              />
            </div>

            <div className="flex gap-4">
              <button
                type="submit"
                disabled={isLoading}
                className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-lg font-semibold transition disabled:opacity-50"
              >
                {isLoading ? "Creating..." : "Create Invoice"}
              </button>
              <Link
                href="/ar/invoices"
                className="bg-slate-600 hover:bg-slate-700 text-white px-8 py-3 rounded-lg font-semibold transition"
              >
                Cancel
              </Link>
            </div>
          </form>
        </div>
      </main>
    </div>
  )
}
