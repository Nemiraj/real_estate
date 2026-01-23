<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *'); // Allow requests from React app

// Database credentials
$host = "localhost";
$db = "real_estate_db";
$user = "root";
$pass = "";

// Connect to MySQL
$conn = new mysqli($host, $user, $pass, $db);
if ($conn->connect_error) {
    http_response_code(500);
    echo json_encode(["error" => "Database connection failed"]);
    exit;
}

// Fetch new launches (latest 10)
$sql = "SELECT id, title, city, location, price,configuration,images,builder,url FROM new_launches;";
$result = $conn->query($sql);

$launches = [];
if ($result) {
    while ($row = $result->fetch_assoc()) {
        $launches[] = $row;
    }
    echo json_encode($launches);
} else {
    http_response_code(500);
    echo json_encode(["error" => "Failed to fetch launches"]);
}

$conn->close();
?>
