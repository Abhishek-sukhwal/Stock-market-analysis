<?php
session_start();
session_unset();
session_destroy();

header("Location: login.html?success=You have been logged out successfully");
exit();
?>
