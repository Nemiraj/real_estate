<?php
error_reporting(E_ALL);
ini_set('display_errors', 1);

header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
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
   JWT CONFIG
================================ */
$JWT_SECRET = "your_jwt_secret_key_here"; // change in production
$JWT_EXPIRY = 7 * 24 * 60 * 60; // 7 days

function base64UrlEncode($data) {
    return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
}

function base64UrlDecode($data) {
    return base64_decode(strtr($data, '-_', '+/'));
}

function generateJWT($payload, $secret, $expiry) {
    $header = base64UrlEncode(json_encode(["alg" => "HS256", "typ" => "JWT"]));
    $payload['exp'] = time() + $expiry;
    $payloadEncoded = base64UrlEncode(json_encode($payload));
    $signature = base64UrlEncode(hash_hmac('sha256', "$header.$payloadEncoded", $secret, true));
    return "$header.$payloadEncoded.$signature";
}

function verifyJWT($token, $secret) {
    $parts = explode('.', $token);
    if (count($parts) !== 3) return false;

    [$header, $payload, $signature] = $parts;
    $validSignature = base64UrlEncode(hash_hmac('sha256', "$header.$payload", $secret, true));

    if ($signature !== $validSignature) return false;

    $data = json_decode(base64UrlDecode($payload), true);
    if (!$data || ($data['exp'] ?? 0) < time()) return false;

    return $data;
}

/* ===============================
   ROUTING
   File: auth.php
   POST /auth.php?action=register
   POST /auth.php?action=login
   GET  /auth.php?action=verify
================================ */

$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';

/* =====================================================
   REGISTER
===================================================== */
if ($method === 'POST' && $action === 'register') {
    try {
        $data = json_decode(file_get_contents("php://input"), true);

        $username = trim($data['username'] ?? '');
        $email    = trim($data['email'] ?? '');
        $password = $data['password'] ?? '';
        $role     = $data['role'] ?? 'user';

        if (!$username || !$email || !$password) {
            http_response_code(400);
            echo json_encode(["error" => "Please provide all required fields"]);
            exit;
        }

        if (strlen($password) < 6) {
            http_response_code(400);
            echo json_encode(["error" => "Password must be at least 6 characters long"]);
            exit;
        }

        // Check existing user
        $stmt = $pdo->prepare("SELECT id FROM users WHERE email = ? OR username = ?");
        $stmt->execute([$email, $username]);
        if ($stmt->fetch()) {
            http_response_code(400);
            echo json_encode(["error" => "User with this email or username already exists"]);
            exit;
        }

        // Hash password
        $hashedPassword = password_hash($password, PASSWORD_BCRYPT);

        // Insert user
        $stmt = $pdo->prepare(
            "INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)"
        );
        $stmt->execute([$username, $email, $hashedPassword, $role]);

        $id = $pdo->lastInsertId();

        // Fetch user
        $stmt = $pdo->prepare("SELECT id, username, email, role, created_at FROM users WHERE id = ?");
        $stmt->execute([$id]);
        $user = $stmt->fetch();

        // Generate token
        $token = generateJWT([
            "userId" => $user['id'],
            "email"  => $user['email'],
            "role"   => $user['role']
        ], $JWT_SECRET, $JWT_EXPIRY);

        http_response_code(201);
        echo json_encode([
            "message" => "User registered successfully",
            "token"   => $token,
            "user"    => $user
        ]);
        exit;

    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(["error" => "Internal server error"]);
        exit;
    }
}

/* =====================================================
   LOGIN
===================================================== */
if ($method === 'POST' && $action === 'login') {
    try {
        $data = json_decode(file_get_contents("php://input"), true);

        $email    = trim($data['email'] ?? '');
        $password = $data['password'] ?? '';

        if (!$email || !$password) {
            http_response_code(400);
            echo json_encode(["error" => "Please provide email and password"]);
            exit;
        }

        // Find user
        $stmt = $pdo->prepare("SELECT * FROM users WHERE email = ?");
        $stmt->execute([$email]);
        $user = $stmt->fetch();

        if (!$user || !password_verify($password, $user['password'])) {
            http_response_code(401);
            echo json_encode(["error" => "Invalid email or password"]);
            exit;
        }

        // Generate token
        $token = generateJWT([
            "userId" => $user['id'],
            "email"  => $user['email'],
            "role"   => $user['role']
        ], $JWT_SECRET, $JWT_EXPIRY);

        $userData = [
            "id"         => $user['id'],
            "username"   => $user['username'],
            "email"      => $user['email'],
            "role"       => $user['role'],
            "created_at" => $user['created_at']
        ];

        echo json_encode([
            "message" => "Login successful",
            "token"   => $token,
            "user"    => $userData
        ]);
        exit;

    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(["error" => "Internal server error"]);
        exit;
    }
}

/* =====================================================
   VERIFY TOKEN
===================================================== */
if ($method === 'GET' && $action === 'verify') {
    try {
        $auth = $_SERVER['HTTP_AUTHORIZATION'] ?? '';
        if (!$auth || !str_starts_with($auth, 'Bearer ')) {
            http_response_code(401);
            echo json_encode(["error" => "No token provided"]);
            exit;
        }

        $token = substr($auth, 7);
        $decoded = verifyJWT($token, $JWT_SECRET);

        if (!$decoded) {
            http_response_code(401);
            echo json_encode(["error" => "Invalid or expired token"]);
            exit;
        }

        // Fetch user
        $stmt = $pdo->prepare("SELECT id, username, email, role, created_at FROM users WHERE id = ?");
        $stmt->execute([$decoded['userId']]);
        $user = $stmt->fetch();

        if (!$user) {
            http_response_code(404);
            echo json_encode(["error" => "User not found"]);
            exit;
        }

        echo json_encode(["user" => $user]);
        exit;

    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(["error" => "Internal server error"]);
        exit;
    }
}

/* ===============================
   NOT FOUND
================================ */
http_response_code(404);
echo json_encode(["error" => "Route not found"]);
