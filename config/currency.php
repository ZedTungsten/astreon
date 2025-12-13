<?php
require_once __DIR__ . '/db.php';
if($_SERVER['REQUEST_METHOD']=='POST'){
    $cur = $_POST['currency'];
    $mysqli->query("UPDATE settings SET value='".$mysqli->real_escape_string($cur)."' WHERE name='base_currency'");
    header('Location: '. base_url . 'config/currency.php'); exit;
}
$r = $mysqli->query("SELECT value FROM settings WHERE name='base_currency'")->fetch_assoc();
$cur = $r['value'] ?? 'PHP';
include __DIR__ . '/../inc/header.php';
?>
<h2>Currency Setting</h2>
<form method="post">
  <select name="currency" class="form-select mb-2">
    <option value='PHP' <?= $cur=='PHP'?'selected':''; ?>>PHP</option>
    <option value='USD' <?= $cur=='USD'?'selected':''; ?>>USD</option>
    <option value='EUR' <?= $cur=='EUR'?'selected':''; ?>>EUR</option>
  </select>
  <button class="btn btn-primary">Save</button>
</form>
<?php include __DIR__ . '/../inc/footer.php'; ?>
