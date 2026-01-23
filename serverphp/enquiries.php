<?php
error_reporting(E_ALL);
ini_set('display_errors', 1);

header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

// Handle preflight
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

/* ===============================
   DATABASE CONFIG
================================ */
$host = "localhost";
$db   = "real_estate_db";
$user = "root";
$pass = "";
$charset = "utf8mb4";

$dsn = "mysql:host=$host;dbname=$db;charset=$charset";

try {
    $pdo = new PDO($dsn, $user, $pass, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["error" => "Database connection failed"]);
    exit;
}

/* ===============================
   ROUTING
   File name: enquiries.php
   URLs:
     GET  /api/enquiries.php
     GET  /api/enquiries.php?property_id=1
     POST /api/enquiries.php
================================ */

$method = $_SERVER['REQUEST_METHOD'];

/* =====================================================
   GET /enquiries.php        → all enquiries
   GET /enquiries.php?property_id=ID → by property
===================================================== */
if ($method === 'GET') {
    try {
        if (isset($_GET['property_id'])) {
            // Enquiries by property
            $stmt = $pdo->prepare(
                "SELECT * FROM enquiries WHERE property_id = ? ORDER BY created_at DESC"
            );
            $stmt->execute([intval($_GET['property_id'])]);
            echo json_encode($stmt->fetchAll());
            exit;
        }

        // All enquiries (with property info)
        $stmt = $pdo->query(
            "SELECT e.*, p.title AS property_title, p.city
             FROM enquiries e
             JOIN properties p ON e.property_id = p.id
             ORDER BY e.created_at DESC"
        );

        echo json_encode($stmt->fetchAll());
        exit;

    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(["error" => "Failed to fetch enquiries"]);
        exit;
    }
}

/* =====================================================
   POST /enquiries.php  → create enquiry
===================================================== */
if ($method === 'POST') {
    try {
        $data = json_decode(file_get_contents("php://input"), true);

        // Basic validation
        if (
            empty($data['property_id']) ||
            empty($data['name']) ||
            empty($data['email']) ||
            empty($data['phone']) ||
            empty($data['message'])
        ) {
            http_response_code(400);
            echo json_encode(["error" => "All fields are required"]);
            exit;
        }

        $stmt = $pdo->prepare(
            "INSERT INTO enquiries (property_id, name, email, phone, message)
             VALUES (?, ?, ?, ?, ?)"
        );

        $stmt->execute([
            intval($data['property_id']),
            trim($data['name']),
            trim($data['email']),
            trim($data['phone']),
            trim($data['message'])
        ]);

        $id = $pdo->lastInsertId();

        // Return created enquiry
        $stmt = $pdo->prepare("SELECT * FROM enquiries WHERE id = ?");
        $stmt->execute([$id]);

        http_response_code(201);
        echo json_encode($stmt->fetch());
        exit;

    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(["error" => "Failed to create enquiry"]);
        exit;
    }
}

/* ===============================
   METHOD NOT ALLOWED
================================ */
http_response_code(405);
echo json_encode(["error" => "Method not allowed"]);
