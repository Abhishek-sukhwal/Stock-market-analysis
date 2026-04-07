<?php
session_start();
require_once "db.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    header("Location: register.html");
    exit();
}

$email = trim($_POST["email"] ?? "");
$password = trim($_POST["password"] ?? "");

if (empty($email) || empty($password)) {
    header("Location: register.html?error=Please fill in all fields");
    exit();
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    header("Location: register.html?error=Please enter a valid email address");
    exit();
}

if (strlen($password) < 6) {
    header("Location: register.html?error=Password must be at least 6 characters");
    exit();
}

$checkStmt = $conn->prepare("SELECT id FROM users WHERE email = ?");
$checkStmt->bind_param("s", $email);
$checkStmt->execute();
$checkStmt->store_result();

if ($checkStmt->num_rows > 0) {
    $checkStmt->close();
    header("Location: register.html?error=Email is already registered");
    exit();
}

$checkStmt->close();

$hashedPassword = password_hash($password, PASSWORD_DEFAULT);
$insertStmt = $conn->prepare("INSERT INTO users (email, password) VALUES (?, ?)");
$insertStmt->bind_param("ss", $email, $hashedPassword);

if ($insertStmt->execute()) {
    $insertStmt->close();
    header("Location: login.html?success=Registration successful. Please login.");
    exit();
}

$insertStmt->close();
header("Location: register.html?error=Registration failed. Please try again.");
exit();
?>
