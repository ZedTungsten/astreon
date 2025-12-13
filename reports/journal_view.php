<?php
require_once __DIR__ . '/../inc/functions.php';
include __DIR__ . '/../inc/header.php';
$id = $_GET['id'] ?? null;
if($id){
  $entry = $mysqli->query('SELECT * FROM journal_entries WHERE id='.(int)$id)->fetch_assoc();
  $lines = $mysqli->query('SELECT l.*, a.code, a.name FROM journal_lines l LEFT JOIN chart_accounts a ON a.id=l.account_id WHERE l.journal_id='.(int)$id)->fetch_all(MYSQLI_ASSOC);
}
if(!$id){
  $entries = $mysqli->query('SELECT * FROM journal_entries ORDER BY entry_date DESC LIMIT 100')->fetch_all(MYSQLI_ASSOC);
  echo '<h5>Recent Journal Entries</h5><table class="table"><thead><tr><th>Date</th><th>Desc</th><th></th></tr></thead><tbody>';
  foreach($entries as $e){ echo "<tr><td>{$e['entry_date']}</td><td>".e($e['description'])."</td><td><a href='?id={$e['id']}'>View</a></td></tr>"; }
  echo '</tbody></table>';
} else {
  echo "<h5>Journal Entry: ".e($entry['description'])."</h5>";
  echo '<table class="table"><thead><tr><th>Account</th><th>Debit</th><th>Credit</th></tr></thead><tbody>';
  foreach($lines as $l){ echo '<tr><td>'.e($l['code']).' - '.e($l['name']).'</td><td>'.number_format($l['debit'],2).'</td><td>'.number_format($l['credit'],2).'</td></tr>'; }
  echo '</tbody></table>';
}
include __DIR__ . '/../inc/footer.php';
