<?php
if(!defined('base_url')) define('base_url','http://localhost:8181/astreon/');
if(!defined('base_app')) define('base_app', str_replace('\\','/',__DIR__).'/' );

require_once __DIR__ . '/../config/db.php';
session_start();
function e($s){ return htmlspecialchars($s, ENT_QUOTES, 'UTF-8'); }
function is_logged_in(){ return !empty($_SESSION['user_id']); }
function require_login(){ if(!is_logged_in()){ header('Location: ' . base_url . 'login.php'); exit; } }
function fetch_all($sql,$params=[]){
    global $mysqli;
    $stmt = $mysqli->prepare($sql);
    if($params){
        $types = is_string($params) ? str_repeat('s', strlen($params)) : str_repeat('s', count($params));
        $success = $stmt->execute($params);
	if (!$success) {
	    die("Execution failed: " . $stmt->error);
	}
    }
    $stmt->execute();
    $res = $stmt->get_result();
    return $res->fetch_all(MYSQLI_ASSOC);
}

function audit($action, $meta=''){
    global $mysqli;
    $uid = $_SESSION['user_id'] ?? null;
    $stmt = $mysqli->prepare('INSERT INTO audit_logs (user_id, action, meta) VALUES (?,?,?)');
    $stmt->bind_param('iss', $uid, $action, $meta);
    $stmt->execute();
}

// Post a journal entry (atomic)
function post_journal($date, $description, $lines){
    global $mysqli;
    // lines: array of ['account_id'=>int,'debit'=>float,'credit'=>float]
    $mysqli->begin_transaction();
    $stmt = $mysqli->prepare('INSERT INTO journal_entries (entry_date, description) VALUES (?,?)');
    $stmt->bind_param('ss', $date, $description); $stmt->execute();
    $jid = $mysqli->insert_id;
    $lstmt = $mysqli->prepare('INSERT INTO journal_lines (journal_id, account_id, debit, credit, currency) VALUES (?,?,?,?,?)');
    if ($lstmt === false) {
        die('POST Journal : MySQL prepare error: ' . $mysqli->error); // Show the actual error from MySQL
    }
    foreach($lines as $ln){
        $acc = intval($ln['account_id']);
        $debit = floatval($ln['debit']);
        $credit = floatval($ln['credit']);
        $currency = $ln['currency'] ?? 'PHP';
        $lstmt->bind_param('iidds', $jid, $acc, $debit, $credit, $currency);
        $lstmt->execute();
        if ($lstmt->execute()) {
            //echo '<div class="alert alert-danger">Record inserted successfully!</div>';
        } else {
            echo '<div class="alert alert-danger">Error posting GL: '.$lstmt->error.'</div>';
        }
    }
    // basic check: debits == credits
    $stmt = $mysqli->prepare("SELECT SUM(debit) AS d, SUM(credit) AS c FROM journal_lines WHERE journal_id = ?");
    $stmt->bind_param("i", $jid);
    $stmt->execute();
    $res = $stmt->get_result()->fetch_assoc();
    $d = floatval($res['d']); $c = floatval($res['c']);
    if(abs($d - $c) > 0.01){ $mysqli->rollback(); throw new Exception('Journal not balanced'); }
    $mysqli->commit();
    audit('post_journal', json_encode(['id'=>$jid,'desc'=>$description]));
    return $jid;
}

// helper: get setting
function get_setting($name){
    global $mysqli;
    $stmt = $mysqli->prepare('SELECT value FROM settings WHERE name=? LIMIT 1');
    $stmt->bind_param('s',$name); $stmt->execute(); $res = $stmt->get_result()->fetch_assoc();
    return $res['value'] ?? null;
}

// validation
function num($v){ return is_numeric($v) ? floatval($v) : 0; }
?>
