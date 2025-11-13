-- Accounting System - Initial Data Seeding
-- Run this script after creating the schema

-- =====================================================
-- 1. INSERT INITIAL COMPANY
-- =====================================================

INSERT INTO companies (company_name, company_code, email, phone, address, city, country, currency_code, fiscal_year_start, status)
VALUES ('Demo Company', 'DEMO001', 'admin@company.com', '+1-800-123-4567', '123 Business Street', 'New York', 'USA', 'USD', 1, 'active');

-- =====================================================
-- 2. INSERT ADMIN USER
-- =====================================================

-- Password: password123 
-- Correct SHA256 hash for "password123": ef92b778bafe771e89245d171bafbee1d13a2061f20e998877347d4adefc644a
INSERT INTO users (company_id, username, email, password_hash, first_name, last_name, role, department, status)
VALUES (1, 'admin', 'admin@company.com', 'ef92b778bafe771e89245d171bafbee1d13a2061f20e998877347d4adefc644a', 'Admin', 'User', 'admin', 'Management', 'active');

-- =====================================================
-- 3. INSERT CHART OF ACCOUNTS (Standard Chart)
-- =====================================================

-- ASSET ACCOUNTS (1000-1999)
INSERT INTO chart_of_accounts (company_id, account_number, account_name, account_type, account_subtype, description, balance_type, opening_balance, is_active)
VALUES 
(1, '1000', 'Cash', 'asset', 'current', 'Cash on hand and in bank accounts', 'debit', 0, 1),
(1, '1010', 'Petty Cash', 'asset', 'current', 'Small cash fund for minor expenses', 'debit', 0, 1),
(1, '1100', 'Accounts Receivable', 'asset', 'current', 'Money owed by customers', 'debit', 0, 1),
(1, '1200', 'Inventory', 'asset', 'current', 'Goods held for sale', 'debit', 0, 1),
(1, '1500', 'Equipment', 'asset', 'fixed', 'Office and operational equipment', 'debit', 0, 1),
(1, '1510', 'Accumulated Depreciation - Equipment', 'asset', 'fixed', 'Depreciation of equipment', 'credit', 0, 1),
(1, '1600', 'Vehicles', 'asset', 'fixed', 'Company vehicles', 'debit', 0, 1),
(1, '1610', 'Accumulated Depreciation - Vehicles', 'asset', 'fixed', 'Depreciation of vehicles', 'credit', 0, 1);

-- LIABILITY ACCOUNTS (2000-2999)
INSERT INTO chart_of_accounts (company_id, account_number, account_name, account_type, account_subtype, description, balance_type, opening_balance, is_active)
VALUES 
(1, '2000', 'Accounts Payable', 'liability', 'current', 'Money owed to vendors and suppliers', 'credit', 0, 1),
(1, '2100', 'Accrued Expenses', 'liability', 'current', 'Expenses incurred but not yet paid', 'credit', 0, 1),
(1, '2200', 'Short-term Loan', 'liability', 'current', 'Loans due within one year', 'credit', 0, 1),
(1, '2500', 'Long-term Debt', 'liability', 'long_term', 'Loans due after one year', 'credit', 0, 1);

-- EQUITY ACCOUNTS (3000-3999)
INSERT INTO chart_of_accounts (company_id, account_number, account_name, account_type, account_subtype, description, balance_type, opening_balance, is_active)
VALUES 
(1, '3000', 'Owner Capital', 'equity', 'capital', 'Owner investment in business', 'credit', 0, 1),
(1, '3100', 'Retained Earnings', 'equity', 'capital', 'Accumulated profits/losses', 'credit', 0, 1),
(1, '3200', 'Current Period Earnings', 'equity', 'income', 'Profit or loss for current period', 'credit', 0, 1);

-- INCOME ACCOUNTS (4000-4999)
INSERT INTO chart_of_accounts (company_id, account_number, account_name, account_type, account_subtype, description, balance_type, opening_balance, is_active)
VALUES 
(1, '4000', 'Sales Revenue', 'income', 'operating', 'Revenue from product sales', 'credit', 0, 1),
(1, '4100', 'Service Revenue', 'income', 'operating', 'Revenue from services rendered', 'credit', 0, 1),
(1, '4200', 'Other Income', 'income', 'non_operating', 'Interest, rental, and other income', 'credit', 0, 1);

-- EXPENSE ACCOUNTS (5000-9999)
INSERT INTO chart_of_accounts (company_id, account_number, account_name, account_type, account_subtype, description, balance_type, opening_balance, is_active)
VALUES 
(1, '5000', 'Cost of Goods Sold', 'expense', 'operating', 'Direct cost of goods sold', 'debit', 0, 1),
(1, '5100', 'Salaries and Wages', 'expense', 'operating', 'Employee salaries and wages', 'debit', 0, 1),
(1, '5200', 'Rent Expense', 'expense', 'operating', 'Monthly rent and occupancy costs', 'debit', 0, 1),
(1, '5300', 'Utilities Expense', 'expense', 'operating', 'Electric, water, gas expenses', 'debit', 0, 1),
(1, '5400', 'Office Supplies', 'expense', 'operating', 'Office and operational supplies', 'debit', 0, 1),
(1, '5500', 'Depreciation Expense', 'expense', 'operating', 'Depreciation of fixed assets', 'debit', 0, 1),
(1, '5600', 'Insurance Expense', 'expense', 'operating', 'Insurance premiums', 'debit', 0, 1),
(1, '5700', 'Travel Expense', 'expense', 'operating', 'Business travel and transportation', 'debit', 0, 1),
(1, '5800', 'Advertising Expense', 'expense', 'operating', 'Marketing and advertising costs', 'debit', 0, 1),
(1, '5900', 'Professional Services', 'expense', 'operating', 'Consulting, legal, accounting fees', 'debit', 0, 1),
(1, '6000', 'Interest Expense', 'expense', 'non_operating', 'Interest on loans and debt', 'debit', 0, 1),
(1, '6100', 'Miscellaneous Expense', 'expense', 'operating', 'Other miscellaneous expenses', 'debit', 0, 1);

-- =====================================================
-- 4. INSERT SAMPLE VENDORS & CUSTOMERS
-- =====================================================

INSERT INTO vendors (company_id, vendor_code, vendor_name, vendor_type, email, phone, city, country, status)
VALUES 
(1, 'VND001', 'Office Supplies Inc', 'company', 'sales@officesupplies.com', '800-555-1111', 'Boston', 'USA', 'active'),
(1, 'VND002', 'Tech Equipment Co', 'company', 'sales@techequip.com', '800-555-2222', 'San Francisco', 'USA', 'active');

INSERT INTO customers (company_id, customer_code, customer_name, customer_type, email, phone, city, country, status)
VALUES 
(1, 'CUST001', 'ABC Corporation', 'company', 'contact@abc-corp.com', '555-1234', 'New York', 'USA', 'active'),
(1, 'CUST002', 'XYZ Industries', 'company', 'contact@xyz-ind.com', '555-5678', 'Chicago', 'USA', 'active');

-- =====================================================
-- 5. INSERT SAMPLE ASSET CATEGORIES
-- =====================================================

INSERT INTO asset_categories (company_id, category_name, description, useful_life_years, depreciation_method)
VALUES 
(1, 'Office Equipment', 'Computers, printers, and office equipment', 5, 'straight_line'),
(1, 'Vehicles', 'Company vehicles and transportation', 10, 'straight_line'),
(1, 'Furniture', 'Office furniture and fixtures', 7, 'straight_line');

-- =====================================================
-- SEEDING COMPLETE
-- =====================================================

-- Verify insertion with these queries:
-- SELECT * FROM companies;
-- SELECT * FROM users;
-- SELECT COUNT(*) as account_count FROM chart_of_accounts WHERE company_id = 1;
-- SELECT * FROM vendors WHERE company_id = 1;
-- SELECT * FROM customers WHERE company_id = 1;
