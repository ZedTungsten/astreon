<?php
require_once __DIR__ . '/../inc/functions.php';
include __DIR__ . '/../inc/header.php';
if($_SERVER['REQUEST_METHOD']=='POST' && ($_POST['action'] ?? '')=='add_asset'){
    $tag=$mysqli->real_escape_string($_POST['tag']); $desc=$mysqli->real_escape_string($_POST['description']);
    $pdate=$_POST['purchased_date']; $cost = num($_POST['cost']); $life = intval($_POST['useful_life_months']); $salv = num($_POST['salvage_value']);
    $mysqli->query("INSERT INTO fixed_assets (tag,description,purchased_date,cost,useful_life_months,salvage_value,currency) VALUES ('".$tag."','".$desc."','".$pdate."',".$cost.",".$life.",".$salv.",'PHP')");
    $aid = $mysqli->insert_id;
    // initial asset debit and cash/creditor credit: post journal
    $asset_account = intval(get_setting('acct_fixed_asset') ?: 1500);
    $cash_account = intval(get_setting('acct_cash') ?: 1000);
    try{ $jid = post_journal($pdate,'Asset purchase '.$tag,[ ['account_id'=>$asset_account,'debit'=>$cost,'credit'=>0,'currency'=>'PHP'], ['account_id'=>$cash_account,'debit'=>0,'credit'=>$cost,'currency'=>'PHP'] ]); } catch(Exception $e){ echo '<div class="alert alert-danger">Journal error</div>'; }
    header('Location: ' . base_url . '/modules/fa.php'); exit;
}
$assets = $mysqli->query('SELECT * FROM fixed_assets ORDER BY purchased_date DESC')->fetch_all(MYSQLI_ASSOC);
?>
<h2>Fixed Assets</h2>
<div class="row">
  <div class="col-md-5">
    <div class="card p-3 mb-3">
      <h5>Add Asset</h5>
      <form method="post"><input type="hidden" name="action" value="add_asset">
        <div class="mb-2"><input name="tag" class="form-control" placeholder="Asset Tag" required></div>
        <div class="mb-2"><input name="description" class="form-control" placeholder="Description"></div>
        <div class="mb-2"><input type="date" name="purchased_date" class="form-control"></div>
        <div class="mb-2"><input name="cost" class="form-control" placeholder="Cost"></div>
        <div class="mb-2"><input name="useful_life_months" class="form-control" placeholder="Useful life (months)"></div>
        <div class="mb-2"><input name="salvage_value" class="form-control" placeholder="Salvage value"></div>
        <button class="btn btn-primary">Add Asset</button>
      </form>
    </div>
  </div>
  <div class="col-md-7">
    <div class="card p-3">
      <h5>Assets</h5>
      <table class="table"><thead><tr><th>Tag</th><th>Description</th><th>Purchased</th><th>Cost</th><th>Accum Dep</th><th>Net</th></tr></thead><tbody>
      <?php foreach($assets as $a): $net = $a['cost'] - $a['accumulated_depreciation']; ?>
      <tr>
        <td><?=e($a['tag'])?></td>
        <td><?=e($a['description'])?></td>
        <td><?=e($a['purchased_date'])?></td>
        <td><?=number_format($a['cost'],2)?></td>
        <td><?=number_format($a['accumulated_depreciation'],2)?></td>
        <td><?=number_format($net,2)?></td></tr>
      <?php endforeach; ?></tbody></table>
      <p class="small">Run depreciation scheduler script (scripts/depreciation.php) monthly.</p>
    </div>
  </div>
</div>
<?php include __DIR__ . '/../inc/footer.php'; ?>
