import { query } from "./db"

export interface Vendor {
  id: number
  vendor_code: string
  vendor_name: string
  email: string
  phone: string
  city: string
  country: string
  payment_terms: string
  credit_limit: number
  total_outstanding: number
  status: string
}

export interface Bill {
  id: number
  bill_number: string
  vendor_id: number
  bill_date: string
  due_date: string
  amount: number
  tax_amount: number
  total_amount: number
  payment_status: string
  bill_status: string
  created_at: string
}

// Vendor Functions
export async function getVendors(companyId: number) {
  try {
    const results: any[] = await query(
      `SELECT id, vendor_code, vendor_name, email, phone, city, country,
              payment_terms, credit_limit, total_outstanding, status
       FROM vendors 
       WHERE company_id = ? AND status = 'active'
       ORDER BY vendor_name`,
      [companyId],
    )
    return results
  } catch (error) {
    console.error("Error fetching vendors:", error)
    throw error
  }
}

export async function getVendorById(vendorId: number) {
  try {
    const results: any[] = await query("SELECT * FROM vendors WHERE id = ?", [vendorId])
    return results.length > 0 ? results[0] : null
  } catch (error) {
    console.error("Error fetching vendor:", error)
    throw error
  }
}

export async function createVendor(companyId: number, vendorData: any) {
  try {
    const result: any = await query(
      `INSERT INTO vendors 
       (company_id, vendor_code, vendor_name, vendor_type, email, phone, 
        address, city, country, payment_terms, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active')`,
      [
        companyId,
        vendorData.vendor_code,
        vendorData.vendor_name,
        vendorData.vendor_type || "company",
        vendorData.email || null,
        vendorData.phone || null,
        vendorData.address || null,
        vendorData.city || null,
        vendorData.country || null,
        vendorData.payment_terms || null,
      ],
    )
    return result.insertId
  } catch (error) {
    console.error("Error creating vendor:", error)
    throw error
  }
}

// Bill Functions
export async function getBills(companyId: number, status?: string) {
  try {
    let sql = `SELECT b.*, v.vendor_name 
               FROM bills b
               JOIN vendors v ON b.vendor_id = v.id
               WHERE b.company_id = ?`
    const params: any[] = [companyId]

    if (status) {
      sql += ` AND b.payment_status = ?`
      params.push(status)
    }

    sql += ` ORDER BY b.bill_date DESC`

    const results: any[] = await query(sql, params)
    return results
  } catch (error) {
    console.error("Error fetching bills:", error)
    throw error
  }
}

export async function getBillById(billId: number) {
  try {
    const results: any[] = await query(
      `SELECT b.*, v.vendor_name, v.vendor_code 
       FROM bills b
       JOIN vendors v ON b.vendor_id = v.id
       WHERE b.id = ?`,
      [billId],
    )
    return results.length > 0 ? results[0] : null
  } catch (error) {
    console.error("Error fetching bill:", error)
    throw error
  }
}

export async function createBill(companyId: number, createdBy: number, billData: any) {
  try {
    // Generate bill number
    const lastBill: any[] = await query(
      `SELECT bill_number FROM bills 
       WHERE company_id = ? 
       ORDER BY bill_number DESC LIMIT 1`,
      [companyId],
    )

    let billNumber = "BILL-00001"
    if (lastBill.length > 0) {
      const lastNum = Number.parseInt(lastBill[0].bill_number.replace("BILL-", ""))
      billNumber = "BILL-" + String(lastNum + 1).padStart(5, "0")
    }

    const totalAmount = billData.amount + (billData.tax_amount || 0)

    const result: any = await query(
      `INSERT INTO bills 
       (company_id, bill_number, vendor_id, bill_date, due_date, amount, 
        tax_amount, total_amount, description, currency_code, 
        payment_status, bill_status, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'USD', 'unpaid', 'draft', ?)`,
      [
        companyId,
        billNumber,
        billData.vendor_id,
        billData.bill_date,
        billData.due_date,
        billData.amount,
        billData.tax_amount || 0,
        totalAmount,
        billData.description,
        createdBy,
      ],
    )

    return result.insertId
  } catch (error) {
    console.error("Error creating bill:", error)
    throw error
  }
}

export async function approveBill(billId: number, userId: number) {
  try {
    await query(
      `UPDATE bills 
       SET bill_status = 'approved', approved_by = ?
       WHERE id = ?`,
      [userId, billId],
    )
    return true
  } catch (error) {
    console.error("Error approving bill:", error)
    throw error
  }
}

// Bill Payment Functions
export async function getBillPayments(companyId: number) {
  try {
    const results: any[] = await query(
      `SELECT bp.*, b.bill_number, v.vendor_name
       FROM bill_payments bp
       JOIN bills b ON bp.bill_id = b.id
       JOIN vendors v ON b.vendor_id = v.id
       WHERE bp.company_id = ?
       ORDER BY bp.payment_date DESC`,
      [companyId],
    )
    return results
  } catch (error) {
    console.error("Error fetching payments:", error)
    throw error
  }
}

export async function createBillPayment(companyId: number, createdBy: number, paymentData: any) {
  try {
    // Generate payment number
    const lastPayment: any[] = await query(
      `SELECT payment_number FROM bill_payments 
       WHERE company_id = ? 
       ORDER BY payment_number DESC LIMIT 1`,
      [companyId],
    )

    let paymentNumber = "BP-00001"
    if (lastPayment.length > 0) {
      const lastNum = Number.parseInt(lastPayment[0].payment_number.replace("BP-", ""))
      paymentNumber = "BP-" + String(lastNum + 1).padStart(5, "0")
    }

    const result: any = await query(
      `INSERT INTO bill_payments 
       (company_id, payment_number, bill_id, payment_date, amount, 
        payment_method, reference_number, notes, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        companyId,
        paymentNumber,
        paymentData.bill_id,
        paymentData.payment_date,
        paymentData.amount,
        paymentData.payment_method,
        paymentData.reference_number || null,
        paymentData.notes || null,
        createdBy,
      ],
    )

    // Update bill payment status
    await updateBillPaymentStatus(paymentData.bill_id, companyId)

    return result.insertId
  } catch (error) {
    console.error("Error creating payment:", error)
    throw error
  }
}

async function updateBillPaymentStatus(billId: number, companyId: number) {
  try {
    const bill: any[] = await query("SELECT total_amount FROM bills WHERE id = ?", [billId])
    const totalPayments: any[] = await query(
      "SELECT COALESCE(SUM(amount), 0) as paid FROM bill_payments WHERE bill_id = ?",
      [billId],
    )

    const total = bill[0].total_amount
    const paid = totalPayments[0].paid

    let status = "unpaid"
    if (paid >= total) {
      status = "paid"
    } else if (paid > 0) {
      status = "partially_paid"
    }

    await query("UPDATE bills SET payment_status = ? WHERE id = ?", [status, billId])
  } catch (error) {
    console.error("Error updating payment status:", error)
  }
}
