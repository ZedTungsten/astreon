<?php
require_once __DIR__ . '/../inc/functions.php';
include __DIR__ . '/../inc/header.php';

if($_SERVER['REQUEST_METHOD']=='POST' && isset($_POST['action']) && $_POST['action']=='add_vendor'){
    $name = $_POST['name']; $contact = $_POST['contact'];
    $mysqli->query("INSERT INTO vendors (name,contact,currency) VALUES ('".$mysqli->real_escape_string($name)."','".$mysqli->real_escape_string($contact)."','PHP')");
    header('Location: ' . base_url . '/modules/ap.php'); exit;
}

if($_SERVER['REQUEST_METHOD']=='POST' && ($_POST['action'] ?? '')=='create_bill'){
    $vendor = intval($_POST['vendor_id']); $bill_no = $mysqli->real_escape_string($_POST['bill_no']); $bill_date = $_POST['bill_date']; $due = $_POST['due_date'];
    $amount = num($_POST['amount']);
    $cur = strval(get_setting('base_currency') ?: 'PHP');
    // insert bill
    $stmt = $mysqli->prepare('INSERT INTO ap_bills (vendor_id,bill_no,bill_date,due_date,amount,currency) VALUES (?,?,?,?,?,?)');
    if ($stmt === false) {
        die('AP : MySQL prepare error: ' . $mysqli->error); // Show the actual error from MySQL
    }

    // Bind parameters
    $stmt->bind_param('isssds',$vendor,$bill_no,$bill_date,$due,$amount,$cur); // Adjust parameter types

    // Execute the statement
    if ($stmt->execute()) {
        echo '<div class="alert alert-danger">Record inserted successfully!</div>';
    } else {
        echo '<div class="alert alert-danger">Error sa: '.$stmt->error.'</div>';
        exit;
    }

    // GL mapping from settings
    $ap_account = intval(get_setting('acct_ap') ?: 2000);
    $expense_account = intval(get_setting('acct_purchase_expense') ?: 5000);
    // post journal: debit expense, credit AP
    try{
        $jid = post_journal($bill_date, 'AP Bill '.$bill_no, [
            ['account_id'=>$expense_account,'debit'=>$amount,'credit'=>0,'currency'=>$cur],
            ['account_id'=>$ap_account,'debit'=>0,'credit'=>$amount,'currency'=>$cur],
        ]);
    } catch(Exception $e){
        echo '<div class="alert alert-danger">Error posting GL: '.e($e->getMessage()).'</div>';
    }
    header('Location: ' . base_url . '/modules/ap.php'); exit;
}

// pay bill -> insert payment and post cash credit, AP debit
if($_SERVER['REQUEST_METHOD']=='POST' && ($_POST['action'] ?? '')=='pay_bill'){
    $bill_id = intval($_POST['bill_id']); $pay_date = $_POST['pay_date']; $amount = num($_POST['amount']);
    $mysqli->query("INSERT INTO ap_payments (bill_id,pay_date,amount,currency,method) VALUES (".$bill_id.",'".$mysqli->real_escape_string($pay_date)."',".$amount.",'PHP','cash')");
    $ap_account = intval(get_setting('acct_ap') ?: 2000);
    $cash_account = intval(get_setting('acct_cash') ?: 1000);
    try{ $jid = post_journal($pay_date,'AP Payment #'.$bill_id,[ ['account_id'=>$ap_account,'debit'=>$amount,'credit'=>0,'currency'=>'PHP'], ['account_id'=>$cash_account,'debit'=>0,'credit'=>$amount,'currency'=>'PHP'] ]); } catch(Exception $e){ echo '<div class="alert alert-danger">Journal error</div>'; }
    header('Location: ' . base_url . '/modules/ap.php'); exit;
}

$vendors = $mysqli->query('SELECT * FROM vendors')->fetch_all(MYSQLI_ASSOC);
$bills = $mysqli->query('SELECT b.*, v.name AS vendor FROM ap_bills b LEFT JOIN vendors v ON v.id=b.vendor_id ORDER BY b.bill_date DESC')->fetch_all(MYSQLI_ASSOC);
?>
<h2>Accounts Payable</h2>
<div class="row">
  <div class="col-md-5">
    <div class="card p-3 mb-3">
      <h5>New Vendor</h5>
      <form method="post">
        <input type="hidden" name="action" value="add_vendor">
        <div class="mb-2"><input name="name" class="form-control" placeholder="Vendor name" required></div>
        <div class="mb-2"><input name="contact" class="form-control" placeholder="Contact"></div>
        <button class="btn btn-success">Add Vendor</button>
      </form>
    </div>
    <div class="card p-3">
      <h5>Create Bill</h5>
      <form method="post" action="">
        <input type="hidden" name="action" value="create_bill">
        <div class="mb-2"><select name="vendor_id" class="form-select" required><?php foreach($vendors as $v): ?><option value="<?=e($v['id'])?>"><?=e($v['name'])?></option><?php endforeach;?></select></div>
        <div class="mb-2"><input name="bill_no" class="form-control" placeholder="Bill No" required></div>
        <div class="mb-2"><input type="date" name="bill_date" class="form-control" title="Bill Date" required></div>
        <div class="mb-2"><input type="date" name="due_date" class="form-control" title="Due Date" required></div>
        <div class="mb-2"><input name="amount" class="form-control" placeholder="Amount" required></div>
        <button class="btn btn-primary">Create</button>
      </form>
    </div>
  </div>
  <div class="col-md-7">
    <div class="card p-3">
      <h5>Open Bills</h5>
      <table class="table fs-md-1">
        <thead><tr><th>Vendor</th><th>Bill #</th><th>Date</th><th>Due</th><th>Amt</th></tr></thead>
        <tbody>
        <?php foreach($bills as $b): ?>
        <tr>
          <td><?=e($b['vendor'])?></td>
          <td><?=e($b['bill_no'])?></td>
          <td><?=e($b['bill_date'])?></td>
          <td><?=e($b['due_date'])?></td>
          <td><?=number_format($b['amount'],2)?></td>
          <td><form method="post" class="d-flex"><input type="hidden" name="action" value="pay_bill"><input type="hidden" name="bill_id" value="<?=e($b['id'])?>"><input name="pay_date" class="form-control form-control-sm me-1" type="date" required><input name="amount" class="form-control form-control-sm me-1" placeholder="0.00" required><button class="btn btn-sm btn-success">Pay</button></form></td>
        </tr>
        <?php endforeach;?>
        </tbody>
      </table>
    </div>
  </div>
</div>
<?php include __DIR__ . '/../inc/footer.php'; ?>
