<?php
require_once __DIR__ . '/../inc/functions.php';
include __DIR__ . '/../inc/header.php';
if(isset($_GET['export']) && $_GET['export']=='csv'){
    // generate simple sales list (SLSP) CSV
    $rows = $mysqli->query("SELECT invoice_no, invoice_date, amount FROM ar_invoices")->fetch_all(MYSQLI_ASSOC);
    header('Content-Type: text/csv');
    header('Content-Disposition: attachment; filename="slsp_sales.csv"');
    $out = fopen('php://output','w');
    fputcsv($out, ['Invoice No','Date','Amount']);
    foreach($rows as $r) fputcsv($out, [$r['invoice_no'],$r['invoice_date'],$r['amount']]);
    exit;
}
echo '<h5>BIR VAT Export</h5><p>Export simple SLSP sales CSV (for BIR)</p>';
echo '<a class="btn btn-sm btn-primary" href="?export=csv">Download SLSP CSV</a>';
include __DIR__ . '/../inc/footer.php';
