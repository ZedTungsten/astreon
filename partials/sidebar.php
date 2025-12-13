<div class="sidebar bg-dark text-white p-3" style="width:260px; min-height:100vh;">
    <div class="d-flex align-items-center mb-4">
        <div class="me-2">
            <img src="<?php echo base_url ?>assets/img/logo.png" style="width:40px;height:40px;border-radius:8px;">
        </div>
        <div>
            <strong>Astreon</strong><br><small>Accounting</small>
        </div>
    </div>
    <ul class="nav flex-column gap-2">
        <li><a href="<?php echo base_url ?>" class="nav-link text-white">Dashboard</a></li>
        <li><a href="<?php echo base_url ?>modules/ap.php" class="nav-link text-white">Accounts Payable</a></li>
        <li><a href="<?php echo base_url ?>modules/ar.php" class="nav-link text-white">Accounts Receivable</a></li>
        <li><a href="<?php echo base_url ?>modules/fa.php" class="nav-link text-white">Fixed Assets</a></li>
        <li><a href="<?php echo base_url ?>modules/gl.php" class="nav-link text-white">General Ledger</a></li>
        <li><a href="<?php echo base_url ?>reports/index.php" class="nav-link text-white">Reports</a></li>
        <li><a href="<?php echo base_url ?>config/currency.php" class="nav-link text-white">Settings</a></li>
        <li><a href="<?php echo base_url ?>logout.php" class="nav-link text-white">Logout</a></li>
    </ul>
</div>
