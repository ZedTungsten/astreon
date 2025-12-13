<?php
require_once __DIR__ . '/../inc/functions.php';
include __DIR__ . '/../inc/header.php';
$accounts = $mysqli->query('SELECT * FROM chart_accounts ORDER BY code')->fetch_all(MYSQLI_ASSOC);
$tot=0;
echo '<h5>Trial Balance</h5><table class="table"><thead><tr><th>Account</th><th>Balance</th></tr></thead><tbody>';
foreach($accounts as $a){
    $res = $mysqli->query('SELECT SUM(debit) AS d, SUM(credit) AS c FROM journal_lines WHERE account_id='.(int)$a['id'])->fetch_assoc();
    $d = $res['d'] ?? 0; $c = $res['c'] ?? 0;
    $bal = $d - $c; $tot += $bal;
    echo '<tr><td>'.e($a['code']).' - '.e($a['name']).'</td><td>'.number_format($bal,2).'</td></tr>';
}
echo '<tr><th>Total</th><th>'.number_format($tot,2).'</th></tr></tbody></table>';
include __DIR__ . '/../inc/footer.php';
