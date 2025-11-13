import { query } from "./db"

export interface ChartOfAccount {
  id: number
  account_number: string
  account_name: string
  account_type: "asset" | "liability" | "equity" | "income" | "expense"
  account_subtype: string
  description: string
  balance_type: "debit" | "credit"
  opening_balance: number
  current_balance: number
  is_active: boolean
  parent_account_id: number | null
  created_at: string
}

export interface JournalEntry {
  id: number
  je_number: string
  je_date: string
  description: string
  reference_type: string
  reference_id: number
  total_debit: number
  total_credit: number
  status: "draft" | "posted" | "reversed" | "approved"
  posted_by: number
  posted_at: string
  created_by: number
  created_at: string
}

// Chart of Accounts Functions
export async function getChartOfAccounts(companyId: number, isActive = true) {
  try {
    const results: any[] = await query(
      `SELECT * FROM chart_of_accounts 
       WHERE company_id = ? AND is_active = ? 
       ORDER BY account_type, account_number`,
      [companyId, isActive ? 1 : 0],
    )
    return results
  } catch (error) {
    console.error("Error fetching chart of accounts:", error)
    throw error
  }
}

export async function getAccountById(accountId: number) {
  try {
    const results: any[] = await query("SELECT * FROM chart_of_accounts WHERE id = ?", [accountId])
    return results.length > 0 ? results[0] : null
  } catch (error) {
    console.error("Error fetching account:", error)
    throw error
  }
}

export async function createAccount(companyId: number, accountData: any) {
  try {
    const result: any = await query(
      `INSERT INTO chart_of_accounts 
       (company_id, account_number, account_name, account_type, account_subtype, 
        description, balance_type, opening_balance, current_balance, is_active, parent_account_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        companyId,
        accountData.account_number,
        accountData.account_name,
        accountData.account_type,
        accountData.account_subtype || null,
        accountData.description || null,
        accountData.balance_type || "debit",
        accountData.opening_balance || 0,
        accountData.opening_balance || 0,
        1,
        accountData.parent_account_id || null,
      ],
    )
    return result.insertId
  } catch (error) {
    console.error("Error creating account:", error)
    throw error
  }
}

export async function updateAccount(accountId: number, accountData: any) {
  try {
    await query(
      `UPDATE chart_of_accounts 
       SET account_number = ?, account_name = ?, account_type = ?, 
           description = ?, balance_type = ?, is_active = ?
       WHERE id = ?`,
      [
        accountData.account_number,
        accountData.account_name,
        accountData.account_type,
        accountData.description,
        accountData.balance_type,
        accountData.is_active ? 1 : 0,
        accountId,
      ],
    )
    return true
  } catch (error) {
    console.error("Error updating account:", error)
    throw error
  }
}

// Journal Entry Functions
export async function getJournalEntries(companyId: number, status?: string) {
  try {
    let sql = `SELECT * FROM journal_entries WHERE company_id = ?`
    const params: any[] = [companyId]

    if (status) {
      sql += ` AND status = ?`
      params.push(status)
    }

    sql += ` ORDER BY je_date DESC, created_at DESC`

    const results: any[] = await query(sql, params)
    return results
  } catch (error) {
    console.error("Error fetching journal entries:", error)
    throw error
  }
}

export async function getJournalEntryById(jeId: number) {
  try {
    const results: any[] = await query("SELECT * FROM journal_entries WHERE id = ?", [jeId])
    return results.length > 0 ? results[0] : null
  } catch (error) {
    console.error("Error fetching journal entry:", error)
    throw error
  }
}

export async function getJournalEntryLines(jeId: number) {
  try {
    const results: any[] = await query(
      `SELECT jel.*, ca.account_number, ca.account_name 
       FROM journal_entry_lines jel
       JOIN chart_of_accounts ca ON jel.account_id = ca.id
       WHERE jel.je_id = ?
       ORDER BY jel.id`,
      [jeId],
    )
    return results
  } catch (error) {
    console.error("Error fetching journal entry lines:", error)
    throw error
  }
}

export async function createJournalEntry(companyId: number, createdBy: number, jeData: any) {
  try {
    // Generate JE Number
    const lastJE: any[] = await query(
      `SELECT je_number FROM journal_entries 
       WHERE company_id = ? 
       ORDER BY je_number DESC LIMIT 1`,
      [companyId],
    )

    let jeNumber = "JE00001"
    if (lastJE.length > 0) {
      const lastNum = Number.parseInt(lastJE[0].je_number.replace("JE", ""))
      jeNumber = "JE" + String(lastNum + 1).padStart(5, "0")
    }

    const result: any = await query(
      `INSERT INTO journal_entries 
       (company_id, je_number, je_date, description, reference_type, reference_id,
        total_debit, total_credit, status, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        companyId,
        jeNumber,
        jeData.je_date,
        jeData.description || null,
        jeData.reference_type || null,
        jeData.reference_id || null,
        jeData.total_debit || 0,
        jeData.total_credit || 0,
        "draft",
        createdBy,
      ],
    )

    return result.insertId
  } catch (error) {
    console.error("Error creating journal entry:", error)
    throw error
  }
}

export async function addJournalEntryLine(jeId: number, lineData: any) {
  try {
    const result: any = await query(
      `INSERT INTO journal_entry_lines 
       (je_id, account_id, description, debit, credit)
       VALUES (?, ?, ?, ?, ?)`,
      [jeId, lineData.account_id, lineData.description, lineData.debit || 0, lineData.credit || 0],
    )
    return result.insertId
  } catch (error) {
    console.error("Error adding journal entry line:", error)
    throw error
  }
}

export async function postJournalEntry(jeId: number, userId: number) {
  try {
    await query(
      `UPDATE journal_entries 
       SET status = 'posted', posted_by = ?, posted_at = NOW()
       WHERE id = ?`,
      [userId, jeId],
    )

    // Update account balances
    const lines: any[] = await query(`SELECT account_id, debit, credit FROM journal_entry_lines WHERE je_id = ?`, [
      jeId,
    ])

    for (const line of lines) {
      const change = (line.debit || 0) - (line.credit || 0)
      await query(
        `UPDATE chart_of_accounts 
         SET current_balance = current_balance + ? 
         WHERE id = ?`,
        [change, line.account_id],
      )
    }

    return true
  } catch (error) {
    console.error("Error posting journal entry:", error)
    throw error
  }
}

// Trial Balance
export async function getTrialBalance(companyId: number, asOfDate: string) {
  try {
    const results: any[] = await query(
      `SELECT ca.id, ca.account_number, ca.account_name, ca.account_type,
              SUM(CASE WHEN jel.debit > 0 THEN jel.debit ELSE 0 END) as total_debit,
              SUM(CASE WHEN jel.credit > 0 THEN jel.credit ELSE 0 END) as total_credit
       FROM chart_of_accounts ca
       LEFT JOIN journal_entry_lines jel ON ca.id = jel.account_id
       LEFT JOIN journal_entries je ON jel.je_id = je.id
       WHERE ca.company_id = ? AND ca.is_active = 1 
       AND (je.je_date <= ? OR je.id IS NULL)
       AND (je.status = 'posted' OR je.id IS NULL)
       GROUP BY ca.id, ca.account_number, ca.account_name, ca.account_type
       ORDER BY ca.account_type, ca.account_number`,
      [companyId, asOfDate],
    )
    return results
  } catch (error) {
    console.error("Error fetching trial balance:", error)
    throw error
  }
}
