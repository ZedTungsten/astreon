-- SQL schema for simple_accounting
CREATE DATABASE IF NOT EXISTS simple_accounting CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE simple_accounting;
CREATE TABLE users (
 id INT AUTO_INCREMENT PRIMARY KEY,
 username VARCHAR(100) UNIQUE,
 password_hash VARCHAR(255),
 role VARCHAR(50) DEFAULT 'user'
);
CREATE TABLE settings (id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(100) UNIQUE, value VARCHAR(255));
INSERT INTO settings (name,value) VALUES ('base_currency','PHP');
CREATE TABLE currencies (code CHAR(3) PRIMARY KEY, name VARCHAR(50), rate_to_php DECIMAL(18,6) DEFAULT 1);
CREATE TABLE chart_accounts ( id INT AUTO_INCREMENT PRIMARY KEY, code VARCHAR(20), name VARCHAR(150), type VARCHAR(50));
CREATE TABLE vendors ( id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(150), contact VARCHAR(150), currency CHAR(3) DEFAULT 'PHP');
CREATE TABLE customers ( id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(150), contact VARCHAR(150), currency CHAR(3) DEFAULT 'PHP');
CREATE TABLE ap_bills ( id INT AUTO_INCREMENT PRIMARY KEY, vendor_id INT, bill_no VARCHAR(50), bill_date DATE, due_date DATE, amount DECIMAL(18,2), currency CHAR(3), status VARCHAR(20) DEFAULT 'open', created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE ap_payments ( id INT AUTO_INCREMENT PRIMARY KEY, bill_id INT, pay_date DATE, amount DECIMAL(18,2), currency CHAR(3), method VARCHAR(50), created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE ar_invoices ( id INT AUTO_INCREMENT PRIMARY KEY, customer_id INT, invoice_no VARCHAR(50), invoice_date DATE, due_date DATE, amount DECIMAL(18,2), currency CHAR(3), status VARCHAR(20) DEFAULT 'open', created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE ar_receipts ( id INT AUTO_INCREMENT PRIMARY KEY, invoice_id INT, pay_date DATE, amount DECIMAL(18,2), currency CHAR(3), method VARCHAR(50), created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE fixed_assets ( id INT AUTO_INCREMENT PRIMARY KEY, tag VARCHAR(50), description VARCHAR(255), purchased_date DATE, cost DECIMAL(18,2), useful_life_months INT, salvage_value DECIMAL(18,2), currency CHAR(3), accumulated_depreciation DECIMAL(18,2) DEFAULT 0, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE journal_entries ( id INT AUTO_INCREMENT PRIMARY KEY, entry_date DATE, description VARCHAR(255), created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE journal_lines ( id INT AUTO_INCREMENT PRIMARY KEY, journal_id INT, account_id INT, debit DECIMAL(18,2) DEFAULT 0, credit DECIMAL(18,2) DEFAULT 0, currency CHAR(3) DEFAULT 'PHP');
INSERT INTO currencies (code,name,rate_to_php) VALUES ('PHP','Philippine Peso',1),('USD','US Dollar',56.5),('EUR','Euro',60);
INSERT INTO chart_accounts (code,name,type) VALUES ('1000','Cash','Asset'),('2000','Accounts Payable','Liability'),('1100','Accounts Receivable','Asset'),('3000','Equity','Equity'),('4000','Revenue','Revenue'),('5000','Expense','Expense');
