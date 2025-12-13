<?php
if(!defined('base_url')) define('base_url','http://localhost:8181/astreon/');
if(!defined('base_app')) define('base_app', str_replace('\\','/',__DIR__).'/' );

$host='localhost';
$db='astreon_php';
$user='root';
$pass='';
$mysqli = new mysqli($host,$user,$pass,$db);
if ($mysqli->connect_errno) {
    die("DB connection failed: " . $mysqli->connect_error);
}
$mysqli->set_charset('utf8mb4');
?>
