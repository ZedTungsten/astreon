import { query } from "./db"

export interface AssetCategory {
  id: number
  category_name: string
  description: string
  useful_life_years: number
  depreciation_method: string
  depreciation_rate: number
}

export interface FixedAsset {
  id: number
  asset_code: string
  asset_name: string
  category_id: number
  purchase_date: string
  purchase_amount: number
  salvage_value: number
  accumulated_depreciation: number
  book_value: number
  status: string
  location: string
  serial_number: string
}

// Asset Category Functions
export async function getAssetCategories(companyId: number) {
  try {
    const results: any[] = await query(
      `SELECT id, category_name, description, useful_life_years, 
              depreciation_method, depreciation_rate
       FROM asset_categories 
       WHERE company_id = ?
       ORDER BY category_name`,
      [companyId],
    )
    return results
  } catch (error) {
    console.error("Error fetching asset categories:", error)
    throw error
  }
}

export async function createAssetCategory(companyId: number, categoryData: any) {
  try {
    const result: any = await query(
      `INSERT INTO asset_categories 
       (company_id, category_name, description, useful_life_years, 
        depreciation_method, depreciation_rate)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        companyId,
        categoryData.category_name,
        categoryData.description || null,
        categoryData.useful_life_years || 5,
        categoryData.depreciation_method || "straight_line",
        categoryData.depreciation_rate || null,
      ],
    )
    return result.insertId
  } catch (error) {
    console.error("Error creating asset category:", error)
    throw error
  }
}

// Fixed Asset Functions
export async function getFixedAssets(companyId: number, status?: string) {
  try {
    let sql = `SELECT fa.*, ac.category_name 
               FROM fixed_assets fa
               JOIN asset_categories ac ON fa.category_id = ac.id
               WHERE fa.company_id = ?`
    const params: any[] = [companyId]

    if (status) {
      sql += ` AND fa.status = ?`
      params.push(status)
    }

    sql += ` ORDER BY fa.asset_code`

    const results: any[] = await query(sql, params)
    return results
  } catch (error) {
    console.error("Error fetching fixed assets:", error)
    throw error
  }
}

export async function getFixedAssetById(assetId: number) {
  try {
    const results: any[] = await query(
      `SELECT fa.*, ac.category_name, ac.useful_life_years, ac.depreciation_method
       FROM fixed_assets fa
       JOIN asset_categories ac ON fa.category_id = ac.id
       WHERE fa.id = ?`,
      [assetId],
    )
    return results.length > 0 ? results[0] : null
  } catch (error) {
    console.error("Error fetching fixed asset:", error)
    throw error
  }
}

export async function createFixedAsset(companyId: number, createdBy: number, assetData: any) {
  try {
    // Generate asset code
    const lastAsset: any[] = await query(
      `SELECT asset_code FROM fixed_assets 
       WHERE company_id = ? 
       ORDER BY asset_code DESC LIMIT 1`,
      [companyId],
    )

    let assetCode = "FA00001"
    if (lastAsset.length > 0) {
      const lastNum = Number.parseInt(lastAsset[0].asset_code.replace("FA", ""))
      assetCode = "FA" + String(lastNum + 1).padStart(5, "0")
    }

    const bookValue = assetData.purchase_amount - (assetData.salvage_value || 0)

    const result: any = await query(
      `INSERT INTO fixed_assets 
       (company_id, asset_code, asset_name, category_id, description, 
        purchase_date, purchase_amount, salvage_value, useful_life_years,
        depreciation_method, accumulated_depreciation, book_value,
        location, serial_number, status, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, 'active', ?)`,
      [
        companyId,
        assetCode,
        assetData.asset_name,
        assetData.category_id,
        assetData.description || null,
        assetData.purchase_date,
        assetData.purchase_amount,
        assetData.salvage_value || 0,
        assetData.useful_life_years || 5,
        assetData.depreciation_method || "straight_line",
        bookValue,
        assetData.location || null,
        assetData.serial_number || null,
        createdBy,
      ],
    )

    return result.insertId
  } catch (error) {
    console.error("Error creating fixed asset:", error)
    throw error
  }
}

// Depreciation Functions
export async function getDepreciationSchedules(assetId: number) {
  try {
    const results: any[] = await query(
      `SELECT id, depreciation_period, depreciation_amount, 
              accumulated_depreciation, book_value, posted
       FROM depreciation_schedules 
       WHERE asset_id = ?
       ORDER BY depreciation_period`,
      [assetId],
    )
    return results
  } catch (error) {
    console.error("Error fetching depreciation schedules:", error)
    throw error
  }
}

export async function calculateAndPostDepreciation(companyId: number, assetId: number, userId: number) {
  try {
    const asset: any[] = await query("SELECT * FROM fixed_assets WHERE id = ? AND company_id = ?", [assetId, companyId])

    if (asset.length === 0) {
      throw new Error("Asset not found")
    }

    const fixedAsset = asset[0]
    const depreciableBase = fixedAsset.purchase_amount - fixedAsset.salvage_value
    const annualDepreciation = depreciableBase / fixedAsset.useful_life_years
    const monthlyDepreciation = annualDepreciation / 12

    // Create monthly depreciation schedule
    const currentDate = new Date()
    const month = String(currentDate.getMonth() + 1).padStart(2, "0")
    const year = currentDate.getFullYear()
    const depreciationPeriod = `${year}-${month}-01`

    const result: any = await query(
      `INSERT INTO depreciation_schedules 
       (asset_id, depreciation_period, depreciation_amount, accumulated_depreciation, book_value, posted)
       VALUES (?, ?, ?, ?, ?, 1)`,
      [
        assetId,
        depreciationPeriod,
        monthlyDepreciation,
        fixedAsset.accumulated_depreciation + monthlyDepreciation,
        fixedAsset.book_value - monthlyDepreciation,
      ],
    )

    // Update asset accumulated depreciation
    await query(
      `UPDATE fixed_assets 
       SET accumulated_depreciation = accumulated_depreciation + ?,
           book_value = book_value - ?
       WHERE id = ?`,
      [monthlyDepreciation, monthlyDepreciation, assetId],
    )

    return result.insertId
  } catch (error) {
    console.error("Error calculating depreciation:", error)
    throw error
  }
}

export async function getAssetDepreciationSummary(companyId: number) {
  try {
    const results: any[] = await query(
      `SELECT 
        ac.category_name,
        COUNT(fa.id) as total_assets,
        SUM(fa.purchase_amount) as total_cost,
        SUM(fa.accumulated_depreciation) as total_depreciation,
        SUM(fa.book_value) as total_book_value
       FROM fixed_assets fa
       JOIN asset_categories ac ON fa.category_id = ac.id
       WHERE fa.company_id = ? AND fa.status = 'active'
       GROUP BY ac.id, ac.category_name
       ORDER BY ac.category_name`,
      [companyId],
    )
    return results
  } catch (error) {
    console.error("Error fetching depreciation summary:", error)
    throw error
  }
}
