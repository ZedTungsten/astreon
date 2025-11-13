import { query } from "./db"

export async function getIncomeStatement(companyId: number, startDate: string, endDate: string) {
  try {
    // Income Accounts
    const incomeAccounts: any[] = await query(
      `SELECT account_number, account_name,
              SUM(CASE WHEN jel.credit > 0 THEN jel.credit ELSE 0 END) as total
       FROM chart_of_accounts ca
       LEFT JOIN journal_entry_lines jel ON ca.id = jel.account_id
       LEFT JOIN journal_entries je ON jel.je_id = je.id
       WHERE ca.company_id = ? AND ca.account_type = 'income'
       AND (je.je_date BETWEEN ? AND ? OR je.id IS NULL)
       AND (je.status = 'posted' OR je.id IS NULL)
       GROUP BY ca.id, ca.account_number, ca.account_name
       ORDER BY ca.account_number`,
      [companyId, startDate, endDate],
    )

    // Expense Accounts
    const expenseAccounts: any[] = await query(
      `SELECT account_number, account_name,
              SUM(CASE WHEN jel.debit > 0 THEN jel.debit ELSE 0 END) as total
       FROM chart_of_accounts ca
       LEFT JOIN journal_entry_lines jel ON ca.id = jel.account_id
       LEFT JOIN journal_entries je ON jel.je_id = je.id
       WHERE ca.company_id = ? AND ca.account_type = 'expense'
       AND (je.je_date BETWEEN ? AND ? OR je.id IS NULL)
       AND (je.status = 'posted' OR je.id IS NULL)
       GROUP BY ca.id, ca.account_number, ca.account_name
       ORDER BY ca.account_number`,
      [companyId, startDate, endDate],
    )

    const totalIncome = incomeAccounts.reduce((sum: number, acc: any) => sum + (acc.total || 0), 0)
    const totalExpenses = expenseAccounts.reduce((sum: number, acc: any) => sum + (acc.total || 0), 0)
    const netIncome = totalIncome - totalExpenses

    return {
      incomeAccounts,
      expenseAccounts,
      totalIncome,
      totalExpenses,
      netIncome,
    }
  } catch (error) {
    console.error("Error generating income statement:", error)
    throw error
  }
}

export async function getBalanceSheet(companyId: number, asOfDate: string) {
  try {
    // Asset Accounts
    const assetAccounts: any[] = await query(
      `SELECT account_number, account_name,
              COALESCE(SUM(CASE WHEN jel.debit > 0 THEN jel.debit ELSE 0 END) - 
                       SUM(CASE WHEN jel.credit > 0 THEN jel.credit ELSE 0 END), 0) as balance
       FROM chart_of_accounts ca
       LEFT JOIN journal_entry_lines jel ON ca.id = jel.account_id
       LEFT JOIN journal_entries je ON jel.je_id = je.id
       WHERE ca.company_id = ? AND ca.account_type = 'asset'
       AND (je.je_date <= ? OR je.id IS NULL)
       AND (je.status = 'posted' OR je.id IS NULL)
       GROUP BY ca.id, ca.account_number, ca.account_name
       ORDER BY ca.account_number`,
      [companyId, asOfDate],
    )

    // Liability Accounts
    const liabilityAccounts: any[] = await query(
      `SELECT account_number, account_name,
              COALESCE(SUM(CASE WHEN jel.credit > 0 THEN jel.credit ELSE 0 END) - 
                       SUM(CASE WHEN jel.debit > 0 THEN jel.debit ELSE 0 END), 0) as balance
       FROM chart_of_accounts ca
       LEFT JOIN journal_entry_lines jel ON ca.id = jel.account_id
       LEFT JOIN journal_entries je ON jel.je_id = je.id
       WHERE ca.company_id = ? AND ca.account_type = 'liability'
       AND (je.je_date <= ? OR je.id IS NULL)
       AND (je.status = 'posted' OR je.id IS NULL)
       GROUP BY ca.id, ca.account_number, ca.account_name
       ORDER BY ca.account_number`,
      [companyId, asOfDate],
    )

    // Equity Accounts
    const equityAccounts: any[] = await query(
      `SELECT account_number, account_name,
              COALESCE(SUM(CASE WHEN jel.credit > 0 THEN jel.credit ELSE 0 END) - 
                       SUM(CASE WHEN jel.debit > 0 THEN jel.debit ELSE 0 END), 0) as balance
       FROM chart_of_accounts ca
       LEFT JOIN journal_entry_lines jel ON ca.id = jel.account_id
       LEFT JOIN journal_entries je ON jel.je_id = je.id
       WHERE ca.company_id = ? AND ca.account_type = 'equity'
       AND (je.je_date <= ? OR je.id IS NULL)
       AND (je.status = 'posted' OR je.id IS NULL)
       GROUP BY ca.id, ca.account_number, ca.account_name
       ORDER BY ca.account_number`,
      [companyId, asOfDate],
    )

    const totalAssets = assetAccounts.reduce((sum: number, acc: any) => sum + (acc.balance || 0), 0)
    const totalLiabilities = liabilityAccounts.reduce((sum: number, acc: any) => sum + (acc.balance || 0), 0)
    const totalEquity = equityAccounts.reduce((sum: number, acc: any) => sum + (acc.balance || 0), 0)

    return {
      assetAccounts,
      liabilityAccounts,
      equityAccounts,
      totalAssets,
      totalLiabilities,
      totalEquity,
    }
  } catch (error) {
    console.error("Error generating balance sheet:", error)
    throw error
  }
}

export async function getAgingAPReport(companyId: number, asOfDate: string) {
  try {
    const results: any[] = await query(
      `SELECT 
        v.vendor_code, v.vendor_name,
        COUNT(b.id) as invoice_count,
        SUM(b.total_amount) as total_amount,
        SUM(CASE WHEN DATEDIFF(?, b.due_date) > 90 THEN b.total_amount ELSE 0 END) as over_90_days,
        SUM(CASE WHEN DATEDIFF(?, b.due_date) BETWEEN 61 AND 90 THEN b.total_amount ELSE 0 END) as days_61_90,
        SUM(CASE WHEN DATEDIFF(?, b.due_date) BETWEEN 31 AND 60 THEN b.total_amount ELSE 0 END) as days_31_60,
        SUM(CASE WHEN DATEDIFF(?, b.due_date) BETWEEN 1 AND 30 THEN b.total_amount ELSE 0 END) as days_1_30,
        SUM(CASE WHEN DATEDIFF(?, b.due_date) <= 0 THEN b.total_amount ELSE 0 END) as not_due
       FROM vendors v
       LEFT JOIN bills b ON v.id = b.vendor_id AND b.payment_status IN ('unpaid', 'partially_paid')
       WHERE v.company_id = ?
       GROUP BY v.id, v.vendor_code, v.vendor_name
       ORDER BY v.vendor_name`,
      [asOfDate, asOfDate, asOfDate, asOfDate, asOfDate, companyId],
    )

    return results
  } catch (error) {
    console.error("Error generating AP aging report:", error)
    throw error
  }
}

export async function getAgingARReport(companyId: number, asOfDate: string) {
  try {
    const results: any[] = await query(
      `SELECT 
        c.customer_code, c.customer_name,
        COUNT(i.id) as invoice_count,
        SUM(i.total_amount) as total_amount,
        SUM(CASE WHEN DATEDIFF(?, i.due_date) > 90 THEN i.total_amount ELSE 0 END) as over_90_days,
        SUM(CASE WHEN DATEDIFF(?, i.due_date) BETWEEN 61 AND 90 THEN i.total_amount ELSE 0 END) as days_61_90,
        SUM(CASE WHEN DATEDIFF(?, i.due_date) BETWEEN 31 AND 60 THEN i.total_amount ELSE 0 END) as days_31_60,
        SUM(CASE WHEN DATEDIFF(?, i.due_date) BETWEEN 1 AND 30 THEN i.total_amount ELSE 0 END) as days_1_30,
        SUM(CASE WHEN DATEDIFF(?, i.due_date) <= 0 THEN i.total_amount ELSE 0 END) as not_due
       FROM customers c
       LEFT JOIN invoices i ON c.id = i.customer_id AND i.payment_status IN ('unpaid', 'partially_paid')
       WHERE c.company_id = ?
       GROUP BY c.id, c.customer_code, c.customer_name
       ORDER BY c.customer_name`,
      [asOfDate, asOfDate, asOfDate, asOfDate, asOfDate, companyId],
    )

    return results
  } catch (error) {
    console.error("Error generating AR aging report:", error)
    throw error
  }
}
