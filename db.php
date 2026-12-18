<?php
$host = 'localhost';
$user = 'root';
$pass = ''; // XAMPP standart paroli bo'sh
$dbname = 'edu_kutubxona_db';

$conn = new mysqli($host, $user, $pass, $dbname);

if ($conn->connect_error) {
    http_response_code(500);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode([
        'status' => 'error',
        'message' => "Ma'lumotlar bazasiga ulanishda xatolik: " . $conn->connect_error
    ]);
    exit;
}

$conn->set_charset('utf8mb4');
?>
