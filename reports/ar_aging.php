<?php
require_once __DIR__ . '/../inc/functions.php';
include __DIR__ . '/../inc/header.php';
$invoices = $mysqli->query('SELECT i.*, c.name as customer FROM ar_invoices i LEFT JOIN customers c ON c.id=i.customer_id')->fetch_all(MYSQLI_ASSOC);
echo '<h5>AR Listing</h5><table class="table"><thead><tr><th>Customer</th><th>Inv #</th><th>Due</th><th>Amt</th></tr></thead><tbody>';
foreach($invoices as $b){ echo '<tr><td>'.e($b['customer']).'</td><td>'.e($b['invoice_no']).'</td><td>'.e($b['due_date']).'</td><td>'.number_format($b['amount'],2).'</td></tr>'; }
echo '</tbody></table>';
include __DIR__ . '/../inc/footer.php';
