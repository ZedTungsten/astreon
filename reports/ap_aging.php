<?php
require_once __DIR__ . '/../inc/functions.php';
include __DIR__ . '/../inc/header.php';
$bills = $mysqli->query('SELECT b.*, v.name as vendor FROM ap_bills b LEFT JOIN vendors v ON v.id=b.vendor_id')->fetch_all(MYSQLI_ASSOC);
echo '<h5>AP Listing</h5><table class="table"><thead><tr><th>Vendor</th><th>Bill #</th><th>Due</th><th>Amt</th></tr></thead><tbody>';
foreach($bills as $b){ echo '<tr><td>'.e($b['vendor']).'</td><td>'.e($b['bill_no']).'</td><td>'.e($b['due_date']).'</td><td>'.number_format($b['amount'],2).'</td></tr>'; }
echo '</tbody></table>';
include __DIR__ . '/../inc/footer.php';
