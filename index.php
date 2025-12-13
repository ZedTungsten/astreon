<?php
require_once 'inc/functions.php';
include 'inc/header.php';
?>
<h1 class="mb-4 fw-bold">Dashboard</h1>
<div class="row g-4">
  <div class="col-md-3">
    <div class="card shadow-sm p-3 rounded-4">
      <h6 class="text-muted">Total Payables</h6>
      <p class="fs-4 fw-bold">₱<?php echo number_format(0,2);?></p>
    </div>
  </div>
  <div class="col-md-3">
    <div class="card shadow-sm p-3 rounded-4">
      <h6 class="text-muted">Total Receivables</h6>
      <p class="fs-4 fw-bold">₱<?php echo number_format(0,2);?></p>
    </div>
  </div>
  <div class="col-md-3">
    <div class="card shadow-sm p-3 rounded-4">
      <h6 class="text-muted">Assets Value</h6>
      <p class="fs-4 fw-bold">₱<?php echo number_format(0,2);?></p>
    </div>
  </div>
  <div class="col-md-3">
    <div class="card shadow-sm p-3 rounded-4">
      <h6 class="text-muted">GL Entries</h6>
      <p class="fs-4 fw-bold">0</p>
    </div>
  </div>
</div>
<?php include 'inc/footer.php'; ?>
