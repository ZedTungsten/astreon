import { query } from "./db"

export interface Customer {
  id: number
  customer_code: string
  customer_name: string
  email: string
  phone: string
  city: string
  country: string
  payment_terms: string
  credit_limit: number
  total_outstanding: number
  status: string
}

export interface Invoice {
  id: number
  invoice_number: string
  customer_id: number
  invoice_date: string
  due_date: string
  amount: number
  tax_amount: number
  total_amount: number
  payment_status: string
  invoice_status: string
  created_at: string
}

// Customer Functions
export async function getCustomers(companyId: number) {
  try {
    const results: any[] = await query(
      `SELECT id, customer_code, customer_name, email, phone, city, country,
              payment_terms, credit_limit, total_outstanding, status
       FROM customers 
       WHERE company_id = ? AND status = 'active'
       ORDER BY customer_name`,
      [companyId],
    )
    return results
  } catch (error) {
    console.error("Error fetching customers:", error)
    throw error
  }
}

export async function getCustomerById(customerId: number) {
  try {
    const results: any[] = await query("SELECT * FROM customers WHERE id = ?", [customerId])
    return results.length > 0 ? results[0] : null
  } catch (error) {
    console.error("Error fetching customer:", error)
    throw error
  }
}

export async function createCustomer(companyId: number, customerData: any) {
  try {
    const result: any = await query(
      `INSERT INTO customers 
       (company_id, customer_code, customer_name, customer_type, email, phone,
        address, city, country, payment_terms, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active')`,
      [
        companyId,
        customerData.customer_code,
        customerData.customer_name,
        customerData.customer_type || "company",
        customerData.email || null,
        customerData.phone || null,
        customerData.address || null,
        customerData.city || null,
        customerData.country || null,
        customerData.payment_terms || null,
      ],
    )
    return result.insertId
  } catch (error) {
    console.error("Error creating customer:", error)
    throw error
  }
}

// Invoice Functions
export async function getInvoices(companyId: number, status?: string) {
  try {
    let sql = `SELECT i.*, c.customer_name 
               FROM invoices i
               JOIN customers c ON i.customer_id = c.id
               WHERE i.company_id = ?`
    const params: any[] = [companyId]

    if (status) {
      sql += ` AND i.payment_status = ?`
      params.push(status)
    }

    sql += ` ORDER BY i.invoice_date DESC`

    const results: any[] = await query(sql, params)
    return results
  } catch (error) {
    console.error("Error fetching invoices:", error)
    throw error
  }
}

export async function getInvoiceById(invoiceId: number) {
  try {
    const results: any[] = await query(
      `SELECT i.*, c.customer_name, c.customer_code 
       FROM invoices i
       JOIN customers c ON i.customer_id = c.id
       WHERE i.id = ?`,
      [invoiceId],
    )
    return results.length > 0 ? results[0] : null
  } catch (error) {
    console.error("Error fetching invoice:", error)
    throw error
  }
}

export async function createInvoice(companyId: number, createdBy: number, invoiceData: any) {
  try {
    // Generate invoice number
    const lastInvoice: any[] = await query(
      `SELECT invoice_number FROM invoices 
       WHERE company_id = ? 
       ORDER BY invoice_number DESC LIMIT 1`,
      [companyId],
    )

    let invoiceNumber = "INV-00001"
    if (lastInvoice.length > 0) {
      const lastNum = Number.parseInt(lastInvoice[0].invoice_number.replace("INV-", ""))
      invoiceNumber = "INV-" + String(lastNum + 1).padStart(5, "0")
    }

    const totalAmount = invoiceData.amount + (invoiceData.tax_amount || 0)

    const result: any = await query(
      `INSERT INTO invoices 
       (company_id, invoice_number, customer_id, invoice_date, due_date, amount,
        tax_amount, total_amount, description, currency_code,
        payment_status, invoice_status, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'USD', 'unpaid', 'draft', ?)`,
      [
        companyId,
        invoiceNumber,
        invoiceData.customer_id,
        invoiceData.invoice_date,
        invoiceData.due_date,
        invoiceData.amount,
        invoiceData.tax_amount || 0,
        totalAmount,
        invoiceData.description,
        createdBy,
      ],
    )

    return result.insertId
  } catch (error) {
    console.error("Error creating invoice:", error)
    throw error
  }
}

export async function approveInvoice(invoiceId: number, userId: number) {
  try {
    await query(
      `UPDATE invoices 
       SET invoice_status = 'sent', approved_by = ?
       WHERE id = ?`,
      [userId, invoiceId],
    )
    return true
  } catch (error) {
    console.error("Error approving invoice:", error)
    throw error
  }
}

// Payment Functions
export async function getPayments(companyId: number) {
  try {
    const results: any[] = await query(
      `SELECT p.*, i.invoice_number, c.customer_name
       FROM payments p
       JOIN invoices i ON p.invoice_id = i.id
       JOIN customers c ON i.customer_id = c.id
       WHERE p.company_id = ?
       ORDER BY p.payment_date DESC`,
      [companyId],
    )
    return results
  } catch (error) {
    console.error("Error fetching payments:", error)
    throw error
  }
}

export async function createPayment(companyId: number, createdBy: number, paymentData: any) {
  try {
    // Generate payment number
    const lastPayment: any[] = await query(
      `SELECT payment_number FROM payments 
       WHERE company_id = ? 
       ORDER BY payment_number DESC LIMIT 1`,
      [companyId],
    )

    let paymentNumber = "PAY-00001"
    if (lastPayment.length > 0) {
      const lastNum = Number.parseInt(lastPayment[0].payment_number.replace("PAY-", ""))
      paymentNumber = "PAY-" + String(lastNum + 1).padStart(5, "0")
    }

    const result: any = await query(
      `INSERT INTO payments 
       (company_id, payment_number, invoice_id, payment_date, amount,
        payment_method, reference_number, notes, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        companyId,
        paymentNumber,
        paymentData.invoice_id,
        paymentData.payment_date,
        paymentData.amount,
        paymentData.payment_method,
        paymentData.reference_number || null,
        paymentData.notes || null,
        createdBy,
      ],
    )

    // Update invoice payment status
    await updateInvoicePaymentStatus(paymentData.invoice_id, companyId)

    return result.insertId
  } catch (error) {
    console.error("Error creating payment:", error)
    throw error
  }
}

async function updateInvoicePaymentStatus(invoiceId: number, companyId: number) {
  try {
    const invoice: any[] = await query("SELECT total_amount FROM invoices WHERE id = ?", [invoiceId])
    const totalPayments: any[] = await query(
      "SELECT COALESCE(SUM(amount), 0) as paid FROM payments WHERE invoice_id = ?",
      [invoiceId],
    )

    const total = invoice[0].total_amount
    const paid = totalPayments[0].paid

    let status = "unpaid"
    if (paid >= total) {
      status = "paid"
    } else if (paid > 0) {
      status = "partially_paid"
    }

    await query("UPDATE invoices SET payment_status = ? WHERE id = ?", [status, invoiceId])
  } catch (error) {
    console.error("Error updating invoice payment status:", error)
  }
}
