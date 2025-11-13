-- Accounting System Database Schema for XAMPP 3.3
-- Compatible with MySQL 5.7+

-- =====================================================
-- 1. CORE TABLES
-- =====================================================

-- Companies Table
CREATE TABLE companies (
  id INT PRIMARY KEY AUTO_INCREMENT,
  company_name VARCHAR(255) NOT NULL,
  company_code VARCHAR(50) NOT NULL UNIQUE,
  email VARCHAR(255),
  phone VARCHAR(20),
  address TEXT,
  city VARCHAR(100),
  country VARCHAR(100),
  currency_code VARCHAR(3) DEFAULT 'USD',
  fiscal_year_start TINYINT DEFAULT 1,
  status ENUM('active', 'inactive') DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Users Table
CREATE TABLE users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  company_id INT NOT NULL,
  username VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  first_name VARCHAR(100),
  last_name VARCHAR(100),
  role ENUM('admin', 'manager', 'accountant') NOT NULL,
  department VARCHAR(100),
  status ENUM('active', 'inactive') DEFAULT 'active',
  last_login DATETIME,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (company_id) REFERENCES companies(id),
  UNIQUE KEY unique_email_company (email, company_id),
  INDEX idx_company (company_id),
  INDEX idx_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =====================================================
-- 2. GENERAL LEDGER (GL) MODULE
-- =====================================================

-- Chart of Accounts
CREATE TABLE chart_of_accounts (
  id INT PRIMARY KEY AUTO_INCREMENT,
  company_id INT NOT NULL,
  account_number VARCHAR(20) NOT NULL,
  account_name VARCHAR(255) NOT NULL,
  account_type ENUM('asset', 'liability', 'equity', 'income', 'expense') NOT NULL,
  account_subtype VARCHAR(100),
  description TEXT,
  balance_type ENUM('debit', 'credit') DEFAULT 'debit',
  opening_balance DECIMAL(15,2) DEFAULT 0,
  current_balance DECIMAL(15,2) DEFAULT 0,
  is_active TINYINT(1) DEFAULT 1,
  parent_account_id INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (company_id) REFERENCES companies(id),
  FOREIGN KEY (parent_account_id) REFERENCES chart_of_accounts(id),
  UNIQUE KEY unique_account_number (company_id, account_number),
  INDEX idx_company (company_id),
  INDEX idx_type (account_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Journal Entries
CREATE TABLE journal_entries (
  id INT PRIMARY KEY AUTO_INCREMENT,
  company_id INT NOT NULL,
  je_number VARCHAR(50) NOT NULL,
  je_date DATE NOT NULL,
  description TEXT,
  reference_type VARCHAR(50),
  reference_id INT,
  total_debit DECIMAL(15,2) DEFAULT 0,
  total_credit DECIMAL(15,2) DEFAULT 0,
  status ENUM('draft', 'posted', 'reversed', 'approved') DEFAULT 'draft',
  posted_by INT,
  posted_at DATETIME,
  created_by INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (company_id) REFERENCES companies(id),
  FOREIGN KEY (posted_by) REFERENCES users(id),
  FOREIGN KEY (created_by) REFERENCES users(id),
  UNIQUE KEY unique_je_number (company_id, je_number),
  INDEX idx_date (je_date),
  INDEX idx_company (company_id),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Journal Entry Line Items
CREATE TABLE journal_entry_lines (
  id INT PRIMARY KEY AUTO_INCREMENT,
  je_id INT NOT NULL,
  account_id INT NOT NULL,
  description VARCHAR(255),
  debit DECIMAL(15,2) DEFAULT 0,
  credit DECIMAL(15,2) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (je_id) REFERENCES journal_entries(id) ON DELETE CASCADE,
  FOREIGN KEY (account_id) REFERENCES chart_of_accounts(id),
  INDEX idx_je (je_id),
  INDEX idx_account (account_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Trial Balance (cached for performance)
CREATE TABLE trial_balance (
  id INT PRIMARY KEY AUTO_INCREMENT,
  company_id INT NOT NULL,
  account_id INT NOT NULL,
  balance_date DATE NOT NULL,
  debit_balance DECIMAL(15,2) DEFAULT 0,
  credit_balance DECIMAL(15,2) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (company_id) REFERENCES companies(id),
  FOREIGN KEY (account_id) REFERENCES chart_of_accounts(id),
  UNIQUE KEY unique_balance (company_id, account_id, balance_date),
  INDEX idx_company_date (company_id, balance_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =====================================================
-- 3. ACCOUNTS PAYABLE (AP) MODULE
-- =====================================================

-- Vendors Table
CREATE TABLE vendors (
  id INT PRIMARY KEY AUTO_INCREMENT,
  company_id INT NOT NULL,
  vendor_code VARCHAR(50) NOT NULL,
  vendor_name VARCHAR(255) NOT NULL,
  vendor_type ENUM('individual', 'company', 'government') DEFAULT 'company',
  email VARCHAR(255),
  phone VARCHAR(20),
  website VARCHAR(255),
  address TEXT,
  city VARCHAR(100),
  state VARCHAR(100),
  country VARCHAR(100),
  zip_code VARCHAR(20),
  tax_id VARCHAR(50),
  contact_person VARCHAR(100),
  payment_terms VARCHAR(100),
  credit_limit DECIMAL(15,2),
  total_outstanding DECIMAL(15,2) DEFAULT 0,
  status ENUM('active', 'inactive', 'on_hold') DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (company_id) REFERENCES companies(id),
  UNIQUE KEY unique_vendor_code (company_id, vendor_code),
  INDEX idx_company (company_id),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Bills (Purchase Invoices)
CREATE TABLE bills (
  id INT PRIMARY KEY AUTO_INCREMENT,
  company_id INT NOT NULL,
  bill_number VARCHAR(50) NOT NULL,
  vendor_id INT NOT NULL,
  bill_date DATE NOT NULL,
  due_date DATE,
  amount DECIMAL(15,2) NOT NULL,
  tax_amount DECIMAL(15,2) DEFAULT 0,
  total_amount DECIMAL(15,2) NOT NULL,
  description TEXT,
  reference_number VARCHAR(100),
  currency_code VARCHAR(3) DEFAULT 'USD',
  payment_status ENUM('unpaid', 'partially_paid', 'paid', 'overdue', 'cancelled') DEFAULT 'unpaid',
  bill_status ENUM('draft', 'approved', 'received', 'cancelled') DEFAULT 'draft',
  notes TEXT,
  gl_account_id INT,
  created_by INT NOT NULL,
  approved_by INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (company_id) REFERENCES companies(id),
  FOREIGN KEY (vendor_id) REFERENCES vendors(id),
  FOREIGN KEY (gl_account_id) REFERENCES chart_of_accounts(id),
  FOREIGN KEY (created_by) REFERENCES users(id),
  FOREIGN KEY (approved_by) REFERENCES users(id),
  UNIQUE KEY unique_bill_number (company_id, bill_number),
  INDEX idx_vendor (vendor_id),
  INDEX idx_date (bill_date),
  INDEX idx_status (payment_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Bill Line Items
CREATE TABLE bill_lines (
  id INT PRIMARY KEY AUTO_INCREMENT,
  bill_id INT NOT NULL,
  description VARCHAR(255) NOT NULL,
  quantity DECIMAL(10,2) DEFAULT 1,
  unit_price DECIMAL(15,2) NOT NULL,
  line_amount DECIMAL(15,2) NOT NULL,
  tax_rate DECIMAL(5,2) DEFAULT 0,
  tax_amount DECIMAL(15,2) DEFAULT 0,
  gl_account_id INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (bill_id) REFERENCES bills(id) ON DELETE CASCADE,
  FOREIGN KEY (gl_account_id) REFERENCES chart_of_accounts(id),
  INDEX idx_bill (bill_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Bill Payments
CREATE TABLE bill_payments (
  id INT PRIMARY KEY AUTO_INCREMENT,
  company_id INT NOT NULL,
  payment_number VARCHAR(50) NOT NULL,
  bill_id INT NOT NULL,
  payment_date DATE NOT NULL,
  amount DECIMAL(15,2) NOT NULL,
  payment_method ENUM('check', 'bank_transfer', 'credit_card', 'cash', 'other') NOT NULL,
  reference_number VARCHAR(100),
  notes TEXT,
  created_by INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (company_id) REFERENCES companies(id),
  FOREIGN KEY (bill_id) REFERENCES bills(id),
  FOREIGN KEY (created_by) REFERENCES users(id),
  UNIQUE KEY unique_payment_number (company_id, payment_number),
  INDEX idx_bill (bill_id),
  INDEX idx_date (payment_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =====================================================
-- 4. ACCOUNTS RECEIVABLE (AR) MODULE
-- =====================================================

-- Customers Table
CREATE TABLE customers (
  id INT PRIMARY KEY AUTO_INCREMENT,
  company_id INT NOT NULL,
  customer_code VARCHAR(50) NOT NULL,
  customer_name VARCHAR(255) NOT NULL,
  customer_type ENUM('individual', 'company', 'government') DEFAULT 'company',
  email VARCHAR(255),
  phone VARCHAR(20),
  website VARCHAR(255),
  address TEXT,
  city VARCHAR(100),
  state VARCHAR(100),
  country VARCHAR(100),
  zip_code VARCHAR(20),
  tax_id VARCHAR(50),
  contact_person VARCHAR(100),
  payment_terms VARCHAR(100),
  credit_limit DECIMAL(15,2),
  total_outstanding DECIMAL(15,2) DEFAULT 0,
  status ENUM('active', 'inactive', 'on_hold') DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (company_id) REFERENCES companies(id),
  UNIQUE KEY unique_customer_code (company_id, customer_code),
  INDEX idx_company (company_id),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Invoices
CREATE TABLE invoices (
  id INT PRIMARY KEY AUTO_INCREMENT,
  company_id INT NOT NULL,
  invoice_number VARCHAR(50) NOT NULL,
  customer_id INT NOT NULL,
  invoice_date DATE NOT NULL,
  due_date DATE,
  amount DECIMAL(15,2) NOT NULL,
  tax_amount DECIMAL(15,2) DEFAULT 0,
  total_amount DECIMAL(15,2) NOT NULL,
  description TEXT,
  reference_number VARCHAR(100),
  currency_code VARCHAR(3) DEFAULT 'USD',
  payment_status ENUM('unpaid', 'partially_paid', 'paid', 'overdue', 'cancelled') DEFAULT 'unpaid',
  invoice_status ENUM('draft', 'sent', 'approved', 'cancelled') DEFAULT 'draft',
  notes TEXT,
  gl_account_id INT,
  created_by INT NOT NULL,
  approved_by INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (company_id) REFERENCES companies(id),
  FOREIGN KEY (customer_id) REFERENCES customers(id),
  FOREIGN KEY (gl_account_id) REFERENCES chart_of_accounts(id),
  FOREIGN KEY (created_by) REFERENCES users(id),
  FOREIGN KEY (approved_by) REFERENCES users(id),
  UNIQUE KEY unique_invoice_number (company_id, invoice_number),
  INDEX idx_customer (customer_id),
  INDEX idx_date (invoice_date),
  INDEX idx_status (payment_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Invoice Line Items
CREATE TABLE invoice_lines (
  id INT PRIMARY KEY AUTO_INCREMENT,
  invoice_id INT NOT NULL,
  description VARCHAR(255) NOT NULL,
  quantity DECIMAL(10,2) DEFAULT 1,
  unit_price DECIMAL(15,2) NOT NULL,
  line_amount DECIMAL(15,2) NOT NULL,
  tax_rate DECIMAL(5,2) DEFAULT 0,
  tax_amount DECIMAL(15,2) DEFAULT 0,
  gl_account_id INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE CASCADE,
  FOREIGN KEY (gl_account_id) REFERENCES chart_of_accounts(id),
  INDEX idx_invoice (invoice_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Payments (Customer)
CREATE TABLE payments (
  id INT PRIMARY KEY AUTO_INCREMENT,
  company_id INT NOT NULL,
  payment_number VARCHAR(50) NOT NULL,
  invoice_id INT NOT NULL,
  payment_date DATE NOT NULL,
  amount DECIMAL(15,2) NOT NULL,
  payment_method ENUM('check', 'bank_transfer', 'credit_card', 'cash', 'other') NOT NULL,
  reference_number VARCHAR(100),
  notes TEXT,
  created_by INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (company_id) REFERENCES companies(id),
  FOREIGN KEY (invoice_id) REFERENCES invoices(id),
  FOREIGN KEY (created_by) REFERENCES users(id),
  UNIQUE KEY unique_payment_number (company_id, payment_number),
  INDEX idx_invoice (invoice_id),
  INDEX idx_date (payment_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =====================================================
-- 5. FIXED ASSETS (FA) MODULE
-- =====================================================

-- Asset Categories
CREATE TABLE asset_categories (
  id INT PRIMARY KEY AUTO_INCREMENT,
  company_id INT NOT NULL,
  category_name VARCHAR(255) NOT NULL,
  description TEXT,
  useful_life_years INT DEFAULT 5,
  depreciation_method ENUM('straight_line', 'declining_balance', 'units_of_production') DEFAULT 'straight_line',
  depreciation_rate DECIMAL(5,2),
  gl_asset_account_id INT,
  gl_depreciation_account_id INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (company_id) REFERENCES companies(id),
  FOREIGN KEY (gl_asset_account_id) REFERENCES chart_of_accounts(id),
  FOREIGN KEY (gl_depreciation_account_id) REFERENCES chart_of_accounts(id),
  INDEX idx_company (company_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Fixed Assets
CREATE TABLE fixed_assets (
  id INT PRIMARY KEY AUTO_INCREMENT,
  company_id INT NOT NULL,
  asset_code VARCHAR(50) NOT NULL,
  asset_name VARCHAR(255) NOT NULL,
  category_id INT NOT NULL,
  description TEXT,
  purchase_date DATE NOT NULL,
  purchase_amount DECIMAL(15,2) NOT NULL,
  salvage_value DECIMAL(15,2) DEFAULT 0,
  useful_life_years INT,
  depreciation_method ENUM('straight_line', 'declining_balance', 'units_of_production') DEFAULT 'straight_line',
  accumulated_depreciation DECIMAL(15,2) DEFAULT 0,
  book_value DECIMAL(15,2),
  location VARCHAR(255),
  serial_number VARCHAR(100),
  supplier_id INT,
  status ENUM('active', 'disposed', 'retired', 'damaged') DEFAULT 'active',
  disposal_date DATE,
  disposal_amount DECIMAL(15,2),
  created_by INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (company_id) REFERENCES companies(id),
  FOREIGN KEY (category_id) REFERENCES asset_categories(id),
  FOREIGN KEY (supplier_id) REFERENCES vendors(id),
  FOREIGN KEY (created_by) REFERENCES users(id),
  UNIQUE KEY unique_asset_code (company_id, asset_code),
  INDEX idx_company (company_id),
  INDEX idx_category (category_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Depreciation Schedules
CREATE TABLE depreciation_schedules (
  id INT PRIMARY KEY AUTO_INCREMENT,
  asset_id INT NOT NULL,
  depreciation_period DATE NOT NULL,
  depreciation_amount DECIMAL(15,2) NOT NULL,
  accumulated_depreciation DECIMAL(15,2),
  book_value DECIMAL(15,2),
  posted TINYINT(1) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (asset_id) REFERENCES fixed_assets(id) ON DELETE CASCADE,
  UNIQUE KEY unique_depreciation (asset_id, depreciation_period),
  INDEX idx_asset (asset_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =====================================================
-- 6. AUDIT & LOGGING
-- =====================================================

-- Audit Log
CREATE TABLE audit_log (
  id INT PRIMARY KEY AUTO_INCREMENT,
  company_id INT NOT NULL,
  user_id INT,
  module VARCHAR(50),
  action VARCHAR(100),
  table_name VARCHAR(100),
  record_id INT,
  old_values JSON,
  new_values JSON,
  ip_address VARCHAR(45),
  user_agent TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (company_id) REFERENCES companies(id),
  FOREIGN KEY (user_id) REFERENCES users(id),
  INDEX idx_company (company_id),
  INDEX idx_user (user_id),
  INDEX idx_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =====================================================
-- 7. CREATE INDEXES FOR PERFORMANCE
-- =====================================================

CREATE INDEX idx_bills_company ON bills(company_id);
CREATE INDEX idx_bills_vendor ON bills(vendor_id);
CREATE INDEX idx_invoices_company ON invoices(company_id);
CREATE INDEX idx_invoices_customer ON invoices(customer_id);
CREATE INDEX idx_fixed_assets_company ON fixed_assets(company_id);
CREATE INDEX idx_je_company ON journal_entries(company_id);
