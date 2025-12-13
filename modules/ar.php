<?php
require_once __DIR__ . '/../inc/functions.php';
include __DIR__ . '/../inc/header.php';
if($_SERVER['REQUEST_METHOD']=='POST' && isset($_POST['action']) && $_POST['action']=='add_customer'){
    $name=$_POST['name']; $contact=$_POST['contact'];
    $mysqli->query("INSERT INTO customers (name,contact,currency) VALUES ('".$mysqli->real_escape_string($name)."','".$mysqli->real_escape_string($contact)."','PHP')");
    header('Location: ' . base_url . '/modules/ar.php'); exit;
}

if($_SERVER['REQUEST_METHOD']=='POST' && ($_POST['action'] ?? '')=='create_invoice'){
    $cust = intval($_POST['customer_id']); $invno = $mysqli->real_escape_string($_POST['invoice_no']);
    $idate = $_POST['invoice_date']; $due = $_POST['due_date']; $amt = num($_POST['amount']);
    $stmt = $mysqli->prepare('INSERT INTO ar_invoices (customer_id,invoice_no,invoice_date,due_date,amount,currency) VALUES (?,?,?,?,?)');
    $cur='PHP'; $stmt->bind_param('isssd',$cust,$invno,$idate,$due,$amt); $stmt->execute();
    // GL post: debit AR, credit Revenue
    $ar_account = intval(get_setting('acct_ar') ?: 1100);
    $rev_account = intval(get_setting('acct_revenue') ?: 4000);
    try{ $jid = post_journal($idate,'Invoice '.$invno,[ ['account_id'=>$ar_account,'debit'=>$amt,'credit'=>0,'currency'=>'PHP'], ['account_id'=>$rev_account,'debit'=>0,'credit'=>$amt,'currency'=>'PHP'] ]); } catch(Exception $e){ echo '<div class="alert alert-danger">Journal error</div>'; }
    header('Location: ' . base_url . '/modules/ar.php'); exit;
}

if($_SERVER['REQUEST_METHOD']=='POST' && ($_POST['action'] ?? '')=='receive_payment'){
    $invoice = intval($_POST['invoice_id']); $pdate = $_POST['pay_date']; $amt = num($_POST['amount']);
    $mysqli->query("INSERT INTO ar_receipts (invoice_id,pay_date,amount,currency,method) VALUES (".$invoice.",'".$mysqli->real_escape_string($pdate)."',".$amt.",'PHP','cash')");
    $ar_account = intval(get_setting('acct_ar') ?: 1100);
    $cash_account = intval(get_setting('acct_cash') ?: 1000);
    try{ $jid = post_journal($pdate,'Receipt #'.$invoice,[ ['account_id'=>$cash_account,'debit'=>$amt,'credit'=>0,'currency'=>'PHP'], ['account_id'=>$ar_account,'debit'=>0,'credit'=>$amt,'currency'=>'PHP'] ]); } catch(Exception $e){ echo '<div class="alert alert-danger">Journal error</div>'; }
    header('Location: ' . base_url . '/modules/ar.php'); exit;
}

$customers = $mysqli->query('SELECT * FROM customers')->fetch_all(MYSQLI_ASSOC);
$invoices = $mysqli->query('SELECT i.*, c.name AS customer FROM ar_invoices i LEFT JOIN customers c ON c.id=i.customer_id ORDER BY i.invoice_date DESC')->fetch_all(MYSQLI_ASSOC);
?>
<h2>Accounts Receivable</h2>
<div class="row">
  <div class="col-md-5">
    <div class="card p-3 mb-3">
      <h5>New Customer</h5>
      <form method="post">
        <input type="hidden" name="action" value="add_customer">
        <div class="mb-2"><input name="name" class="form-control" placeholder="Customer name" required></div>
        <div class="mb-2"><input name="contact" class="form-control" placeholder="Contact"></div>
        <button class="btn btn-success">Add Customer</button>
      </form>
    </div>
    <div class="card p-3">
      <h5>Create Invoice</h5>
      <form method="post"><input type="hidden" name="action" value="create_invoice">
        <div class="mb-2"><select name="customer_id" class="form-select"><?php foreach($customers as $c): ?><option value="<?=e($c['id'])?>"><?=e($c['name'])?></option><?php endforeach;?></select></div>
        <div class="mb-2"><input name="invoice_no" class="form-control" placeholder="Invoice No"></div>
        <div class="mb-2"><input type="date" name="invoice_date" class="form-control"></div>
        <div class="mb-2"><input type="date" name="due_date" class="form-control"></div>
        <div class="mb-2"><input name="amount" class="form-control" placeholder="Amount"></div>
        <button class="btn btn-primary">Create Invoice</button>
      </form>
    </div>
  </div>
  <div class="col-md-7">
    <div class="card p-3">
      <h5>Open Invoices</h5>
      <table class="table">
        <thead><tr><th>Customer</th><th>Inv #</th><th>Date</th><th>Due</th><th>Amt</th></tr></thead>
        <tbody>
        <?php foreach($invoices as $i): ?>
        <tr>
          <td><?=e($i['customer'])?></td>
          <td><?=e($i['invoice_no'])?></td>
          <td><?=e($i['invoice_date'])?></td>
          <td><?=e($i['due_date'])?></td>
          <td><?=number_format($i['amount'],2)?></td>
        </tr>
        <?php endforeach;?>
        </tbody>
      </table>
    </div>
  </div>
</div>
<?php include __DIR__ . '/../inc/footer.php'; ?>
