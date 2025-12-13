<?php
require_once 'config/db.php';
session_start();
$error='';
if($_SERVER['REQUEST_METHOD']==='POST'){
    $u = $_POST['username'] ?? '';
    $p = $_POST['password'] ?? '';
    $stmt = $mysqli->prepare('SELECT id,password_hash,role FROM users WHERE username=? LIMIT 1');
    $stmt->bind_param('s',$u);
    $stmt->execute();
    $res = $stmt->get_result()->fetch_assoc();
    if($res && password_verify($p,$res['password_hash'])){
        $_SESSION['user_id']=$res['id'];
        $_SESSION['user_role']=$res['role'];
        header('Location: ' . base_url); exit;
    } else {
        $error='Invalid username or password';
    }
}
?>
<!DOCTYPE html>
<html>
<head>
 <meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
 <title>Login - Astreon</title>
 <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
 <link rel="stylesheet" href="<?php echo base_url ?>assets/css/style.css">
 <style>
 body{background:linear-gradient(135deg,#eef2f7,#f8fbff);}
 .login-card{max-width:420px;margin:auto;margin-top:6vh;border-radius:14px;box-shadow:0 10px 30px rgba(0,0,0,.08);}
 </style>
</head>
<body>
<div class="container">
  <div class="card login-card p-4">
    <div class="card-body">
      <!--<h3 class="mb-3">Astreon</h3>-->
      <img src="<?php echo base_url ?>assets/img/logo.png" style="width:340px;height:160px;border-radius:8px;">
      <?php if($error): ?><div class="alert alert-danger"><?=htmlspecialchars($error)?></div><?php endif; ?>
      <form method="post">
        <div class="mb-3"><label class="form-label">Username</label><input name="username" class="form-control" required></div>
        <div class="mb-3"><label class="form-label">Password</label><input type="password" name="password" class="form-control" required></div>
        <div class="d-grid"><button class="btn btn-primary">Login</button></div>
      </form>
    </div>
  </div>
</div>
</body>
</html>
