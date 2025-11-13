# Accounting System - Setup Guide for XAMPP 3.3

## Prerequisites
- XAMPP 3.3 installed and running
- Node.js 18+ installed
- MySQL running in XAMPP

## Step 1: Database Setup

### Option A: Using phpMyAdmin (GUI)
1. Open XAMPP Control Panel and ensure **MySQL** is running
2. Open phpMyAdmin: http://localhost/phpmyadmin
3. Click **New** in the left sidebar to create a new database
4. Database name: `accounting_system`
5. Collation: `utf8mb4_unicode_ci`
6. Click **Create**
7. Click on the `accounting_system` database
8. Go to the **SQL** tab
9. Copy and paste the contents of `/scripts/01-create-accounting-schema.sql`
10. Click **Go** to execute
11. Repeat steps 8-10 with `/scripts/02-seed-initial-data.sql`

### Option B: Using MySQL Command Line
\`\`\`bash
# Open Command Prompt and navigate to XAMPP MySQL bin directory
cd C:\xampp\mysql\bin

# Login to MySQL
mysql -u root

# Create database
CREATE DATABASE accounting_system;
USE accounting_system;

# Load schema
source C:\path\to\01-create-accounting-schema.sql;

# Load seed data
source C:\path\to\02-seed-initial-data.sql;

# Verify
SHOW TABLES;
SELECT * FROM users;
\`\`\`

## Step 2: Environment Configuration

1. Open the **Vars** section in the v0 in-chat sidebar
2. Add the following environment variables:
   - `DATABASE_HOST`: localhost
   - `DATABASE_USER`: root
   - `DATABASE_PASSWORD`: (leave empty if no password)
   - `DATABASE_NAME`: accounting_system
   - `SESSION_SECRET`: change-this-to-a-random-secret-key-32-chars-min

## Step 3: Install & Run Application

1. Install dependencies:
   \`\`\`bash
   npm install
   \`\`\`

2. Start development server:
   \`\`\`bash
   npm run dev
   \`\`\`

3. Open browser and go to: http://localhost:3000

## Step 4: Login

**Demo Credentials:**
- Email: `admin@company.com`
- Password: `password123`
- Company ID: `1`

## Database Structure

### Core Tables
- **companies**: Multi-company support
- **users**: User accounts with roles (admin, manager, accountant)

### Module Tables
- **GL Module**: chart_of_accounts, journal_entries, trial_balance
- **AP Module**: vendors, bills, bill_payments
- **AR Module**: customers, invoices, payments
- **FA Module**: fixed_assets, asset_categories, depreciation_schedules

### Audit & Logging
- **audit_log**: Complete audit trail of all transactions

## Troubleshooting

### Database Connection Error
- Ensure MySQL is running in XAMPP
- Check DATABASE_HOST, DATABASE_USER, DATABASE_PASSWORD in environment variables
- Verify `accounting_system` database exists

### Login Fails with "Invalid credentials"
- Verify the seed data was loaded (check users table in phpMyAdmin)
- Password must be: `password123`
- Company ID must be: `1`

### 404 Not Found on Root Path
- Ensure database connection is successful
- Check that all environment variables are set correctly

### Port 3000 Already in Use
- Change the port: `npm run dev -- -p 3001`
- Or kill the process using port 3000

## Creating New Users

You can create new users via the application dashboard once logged in:

1. Login with admin account
2. Navigate to **Settings** → **User Management**
3. Click **Add New User**
4. Fill in details:
   - Email (unique per company)
   - First Name & Last Name
   - Role (admin, manager, accountant)
   - Password (users will change on first login)
5. Click **Save**

## Security Notes
- Change the `SESSION_SECRET` to a strong random value in production
- Use HTTPS in production
- Enable Row Level Security (RLS) if using cloud database
- Regularly backup your database

## Support
For issues or questions, refer to the inline code documentation or check the API route comments.
