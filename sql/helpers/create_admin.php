<?php
require_once('./../../config/db.php');
$pw = $argv[1] ?? '';
if(!$pw){ echo "Usage: php create_admin.php yourpassword\n"; exit;}
$hash = password_hash($pw, PASSWORD_DEFAULT);
$mysqli->query("INSERT INTO users (username,password_hash,role) VALUES ('admin','".$mysqli->real_escape_string($hash)."','admin')");
echo $hash;
echo "Admin user created\n";
?>
