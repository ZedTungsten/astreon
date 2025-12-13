<?php
require_once __DIR__ . '/../inc/functions.php';
include __DIR__ . '/../inc/header.php';

if($_SERVER['REQUEST_METHOD']=='POST' && isset($_POST['action']) && $_POST['action']=='add_journal'){
    $edate = $_POST['entry_date']; $desc = $mysqli->real_escape_string($_POST['description']);
    $mysqli->query("INSERT INTO journal_entries (entry_date,description) VALUES ('".$mysqli->real_escape_string($edate)."','".$desc."')");
    $jid = $mysqli->insert_id;
    if(isset($_POST['lines']) && is_array($_POST['lines'])){
        foreach($_POST['lines'] as $ln){
            $acc = intval($ln['account']); $debit = floatval($ln['debit']); $credit = floatval($ln['credit']);
            $mysqli->query("INSERT INTO journal_lines (journal_id,account_id,debit,credit,currency) VALUES (".$jid.",".$acc.",".$debit.",".$credit.",'PHP')");
        }
    }
    header('Location: /modules/gl.php'); exit;
}
$accounts = $mysqli->query('SELECT * FROM chart_accounts ORDER BY code')->fetch_all(MYSQLI_ASSOC);
$entries = $mysqli->query('SELECT * FROM journal_entries ORDER BY entry_date DESC LIMIT 50')->fetch_all(MYSQLI_ASSOC);
?>
<h2>General Ledger</h2>
<div class="card p-3 mb-3">
  <h5>New Journal Entry</h5>
  <form method="post">
    <input type="hidden" name="action" value="add_journal">
    <div class="row g-2 mb-2">
      <div class="col-3"><input type="date" name="entry_date" class="form-control" required></div>
      <div class="col"><input name="description" class="form-control" placeholder="Description"></div>
    </div>
    <div id="lines">
      <div class="row g-2 align-items-center mb-2">
        <div class="col-4"><select name="lines[0][account]" class="form-select"><?php foreach($accounts as $a): ?><option value="<?=e($a['id'])?>"><?=e($a['code'])?> - <?=e($a['name'])?></option><?php endforeach;?></select></div>
        <div class="col-2"><input name="lines[0][debit]" class="form-control" placeholder="0.00"></div>
        <div class="col-2"><input name="lines[0][credit]" class="form-control" placeholder="0.00"></div>
      </div>
    </div>
    <div class="mt-2">
      <button class="btn btn-sm btn-secondary" type="button" onclick="addLine()">Add line</button>
      <button class="btn btn-primary btn-sm">Post</button>
    </div>
  </form>
</div>

<div class="card p-3">
  <h5>Recent Entries</h5>
  <table class="table">
    <thead><tr><th>Date</th><th>Description</th><th></th></tr></thead>
    <tbody>
    <?php foreach($entries as $e): ?>
    <tr><td><?=e($e['entry_date'])?></td><td><?=e($e['description'])?></td><td><a href="/reports/journal_view.php?id=<?=e($e['id'])?>" class="btn btn-sm btn-outline-primary">View</a></td></tr>
    <?php endforeach;?>
    </tbody>
  </table>
</div>

<script>
let idx=1;
function addLine(){
  const html = `<div class="row g-2 align-items-center mb-2">
        <div class="col-4"><select name="lines[${idx}][account]" class="form-select"><?php foreach($accounts as $a): ?><option value="<?=e($a['id'])?>"><?=e($a['code'])?> - <?=e($a['name'])?></option><?php endforeach;?></select></div>
        <div class="col-2"><input name="lines[${idx}][debit]" class="form-control" placeholder="0.00"></div>
        <div class="col-2"><input name="lines[${idx}][credit]" class="form-control" placeholder="0.00"></div>
      </div>`;
  document.getElementById('lines').insertAdjacentHTML('beforeend', html);
  idx++;
}
</script>

<?php include __DIR__ . '/../inc/footer.php'; ?>
