<?php
// Database verification script for XAMPP

$host = 'localhost';
$user = 'root';
$password = '';
$database = 'accounting_system';

// Create connection
$conn = new mysqli($host, $user, $password, $database);

// Check connection
if ($conn->connect_error) {
    die("Database connection failed: " . $conn->connect_error);
}

echo "✓ Database connected successfully!\n\n";

// Check if users table exists
$result = $conn->query("SELECT COUNT(*) as count FROM users");
if ($result) {
    $row = $result->fetch_assoc();
    echo "✓ Users table exists with " . $row['count'] . " user(s)\n";
} else {
    echo "✗ Users table not found: " . $conn->error . "\n";
}

// Check admin user
$result = $conn->query("SELECT id, email, role, status FROM users WHERE email = 'admin@company.com'");
if ($result && $result->num_rows > 0) {
    $user = $result->fetch_assoc();
    echo "✓ Admin user found:\n";
    echo "  - Email: " . $user['email'] . "\n";
    echo "  - Role: " . $user['role'] . "\n";
    echo "  - Status: " . $user['status'] . "\n";
} else {
    echo "✗ Admin user not found in database\n";
}

// Check companies table
$result = $conn->query("SELECT COUNT(*) as count FROM companies");
if ($result) {
    $row = $result->fetch_assoc();
    echo "✓ Companies table exists with " . $row['count'] . " company(ies)\n";
} else {
    echo "✗ Companies table not found\n";
}

$conn->close();
?>
