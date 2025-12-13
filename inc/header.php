<?php
require_once __DIR__ . '/functions.php';
require_login();
?>
<!DOCTYPE html>
<html>
<head>
 <meta charset="utf-8">
 <meta name="viewport" content="width=device-width,initial-scale=1">
 <title>Astreon</title>
 <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
 <link rel="stylesheet" href="<?php echo base_url ?>assets/css/style.css">
</head>

<style>
/* Desktop only */
@media (min-width: 1024px) {
  html {
    transform: scale(0.8);
    transform-origin: top left;
    width: 125%;
  }
}
</style>

<body class="bg-light d-flex">
<?php include __DIR__ . '/../partials/sidebar.php'; ?>
<div class="content p-4 flex-grow-1">
