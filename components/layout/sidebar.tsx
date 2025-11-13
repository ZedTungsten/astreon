"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"

interface SidebarProps {
  userRole: "admin" | "manager" | "accountant"
}

export function Sidebar({ userRole }: SidebarProps) {
  const router = useRouter()
  const [expandedMenu, setExpandedMenu] = useState<string | null>(null)

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" })
    router.push("/login")
  }

  const toggleMenu = (menu: string) => {
    setExpandedMenu(expandedMenu === menu ? null : menu)
  }

  return (
    <aside className="w-64 bg-slate-900 text-white min-h-screen p-6">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-blue-400">Astreon</h1>
        <p className="text-sm text-slate-400">Accounting System</p>
      </div>

      <nav className="space-y-2 mb-8">
        <Link href="/dashboard" className="block px-4 py-2 rounded hover:bg-slate-800 transition">
          Dashboard
        </Link>

        {/* GL Module */}
        <div>
          <button
            onClick={() => toggleMenu("gl")}
            className="w-full text-left px-4 py-2 rounded hover:bg-slate-800 transition font-semibold text-sm"
          >
            General Ledger
          </button>
          {expandedMenu === "gl" && (
            <div className="pl-4 space-y-1 mt-2">
              <Link href="/gl/chart-of-accounts" className="block px-4 py-2 text-sm rounded hover:bg-slate-700">
                Chart of Accounts
              </Link>
              <Link href="/gl/journal-entries" className="block px-4 py-2 text-sm rounded hover:bg-slate-700">
                Journal Entries
              </Link>
              <Link href="/gl/trial-balance" className="block px-4 py-2 text-sm rounded hover:bg-slate-700">
                Trial Balance
              </Link>
            </div>
          )}
        </div>

        {/* AP Module */}
        <div>
          <button
            onClick={() => toggleMenu("ap")}
            className="w-full text-left px-4 py-2 rounded hover:bg-slate-800 transition font-semibold text-sm"
          >
            Accounts Payable
          </button>
          {expandedMenu === "ap" && (
            <div className="pl-4 space-y-1 mt-2">
              <Link href="/ap/vendors" className="block px-4 py-2 text-sm rounded hover:bg-slate-700">
                Vendors
              </Link>
              <Link href="/ap/bills" className="block px-4 py-2 text-sm rounded hover:bg-slate-700">
                Bills
              </Link>
              <Link href="/ap/payments" className="block px-4 py-2 text-sm rounded hover:bg-slate-700">
                Payments
              </Link>
            </div>
          )}
        </div>

        {/* AR Module */}
        <div>
          <button
            onClick={() => toggleMenu("ar")}
            className="w-full text-left px-4 py-2 rounded hover:bg-slate-800 transition font-semibold text-sm"
          >
            Accounts Receivable
          </button>
          {expandedMenu === "ar" && (
            <div className="pl-4 space-y-1 mt-2">
              <Link href="/ar/customers" className="block px-4 py-2 text-sm rounded hover:bg-slate-700">
                Customers
              </Link>
              <Link href="/ar/invoices" className="block px-4 py-2 text-sm rounded hover:bg-slate-700">
                Invoices
              </Link>
              <Link href="/ar/payments" className="block px-4 py-2 text-sm rounded hover:bg-slate-700">
                Payments
              </Link>
            </div>
          )}
        </div>

        {/* FA Module */}
        <div>
          <button
            onClick={() => toggleMenu("fa")}
            className="w-full text-left px-4 py-2 rounded hover:bg-slate-800 transition font-semibold text-sm"
          >
            Fixed Assets
          </button>
          {expandedMenu === "fa" && (
            <div className="pl-4 space-y-1 mt-2">
              <Link href="/fa/assets" className="block px-4 py-2 text-sm rounded hover:bg-slate-700">
                Assets
              </Link>
              <Link href="/fa/categories" className="block px-4 py-2 text-sm rounded hover:bg-slate-700">
                Categories
              </Link>
              <Link href="/fa/depreciation" className="block px-4 py-2 text-sm rounded hover:bg-slate-700">
                Depreciation
              </Link>
            </div>
          )}
        </div>

        {/* Reports */}
        <div>
          <button
            onClick={() => toggleMenu("reports")}
            className="w-full text-left px-4 py-2 rounded hover:bg-slate-800 transition font-semibold text-sm"
          >
            Reports
          </button>
          {expandedMenu === "reports" && (
            <div className="pl-4 space-y-1 mt-2">
              <Link href="/reports/income-statement" className="block px-4 py-2 text-sm rounded hover:bg-slate-700">
                Income Statement
              </Link>
              <Link href="/reports/balance-sheet" className="block px-4 py-2 text-sm rounded hover:bg-slate-700">
                Balance Sheet
              </Link>
              <Link href="/reports/aging-ap" className="block px-4 py-2 text-sm rounded hover:bg-slate-700">
                AP Aging
              </Link>
              <Link href="/reports/aging-ar" className="block px-4 py-2 text-sm rounded hover:bg-slate-700">
                AR Aging
              </Link>
            </div>
          )}
        </div>
      </nav>

      <button
        onClick={handleLogout}
        className="w-full bg-red-600 hover:bg-red-700 text-white py-2 rounded transition font-semibold"
      >
        Logout
      </button>
    </aside>
  )
}
