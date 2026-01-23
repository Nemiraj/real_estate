<?php
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST');

$host = "localhost";
$db   = "u704095519_real_estate_db";
$user = "u704095519_treaksbe";
$pass = "Treaksbe@1234";

$conn = new mysqli($host, $user, $pass, $db);
if ($conn->connect_error) {
    http_response_code(500);
    echo json_encode(["error" => "Database connection failed"]);
    exit;
}

$uploadDir = __DIR__ . "/uploads/";
if (!file_exists($uploadDir)) {
    mkdir($uploadDir, 0777, true);
}

/* ===== Save Base64 Image ===== */
function saveBase64Image($base64String, $uploadDir)
{
    if (!preg_match('/^data:(image\/[a-zA-Z]+);base64,(.+)$/', $base64String, $matches)) {
        return null;
    }

    $extension = explode('/', $matches[1])[1];
    $data = base64_decode($matches[2]);

    $filename = time() . '-' . rand(100000, 999999) . '.' . $extension;
    file_put_contents($uploadDir . $filename, $data);

    return $filename;
}

$method = $_SERVER['REQUEST_METHOD'];


// ================= POST: CREATE PROPERTY =================
if ($method === 'POST') {

    $data = json_decode(file_get_contents("php://input"), true);

    if (!$data) {
        http_response_code(400);
        echo json_encode(["error" => "Invalid JSON"]);
        exit;
    }

    // Basic fields
    $title = $data['title'] ?? '';
    $description = $data['description'] ?? '';
    $type = $data['type'] ?? '';
    $status = $data['status'] ?? '';
    $price = floatval($data['price'] ?? 0);

    $address = $data['address'] ?? '';
    $city = $data['city'] ?? '';
    $state = $data['state'] ?? '';
    $zip_code = $data['zip_code'] ?? '';

    // Numbers
    $bedrooms = intval($data['bedrooms'] ?? 0);
    $bathrooms = intval($data['bathrooms'] ?? 0);
    $toilets = intval($data['toilets'] ?? 0);
    $study_rooms = intval($data['study_rooms'] ?? 0);
    $area_sqft = floatval($data['area_sqft'] ?? 0);
    $year_built = intval($data['year_built'] ?? 0);
    $parking_spaces = intval($data['parking_spaces'] ?? 0);

    // Extra fields
    $balcony_facing = $data['balcony_facing'] ?? '';
    $facing = $data['facing'] ?? '';
    $floor_number = intval($data['floor_number'] ?? 0);
    $price_per_sqft = floatval($data['price_per_sqft'] ?? 0);

    // Agent
    $agent_name = $data['agent_name'] ?? '';
    $agent_email = $data['agent_email'] ?? '';
    $agent_phone = $data['agent_phone'] ?? '';

    // Images
    $savedImages = [];
    if (!empty($data['images']) && is_array($data['images'])) {
        foreach ($data['images'] as $img) {
            $file = saveBase64Image($img, $uploadDir);
            if ($file) $savedImages[] = $file;
        }
    }

    // Features
    $featuresJSON = json_encode($data['features'] ?? []);
    $imagesJSON = json_encode($savedImages);

    // Insert Query
    $stmt = $conn->prepare(  
        "INSERT INTO properties
        (title, description, type, status, price, address, city, state, zip_code,
         bedrooms, bathrooms, toilets, study_rooms, area_sqft, year_built, parking_spaces,
         images, features, balcony_facing, facing, floor_number, price_per_sqft,
         agent_name, agent_email, agent_phone)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)"
    );

   $stmt->bind_param(
    "ssssdssssiiiidiissssidsss",
    $title,
    $description,
    $type,
    $status,
    $price,

    $address,
    $city,
    $state,
    $zip_code,

    $bedrooms,
    $bathrooms,
    $toilets,
    $study_rooms,

    $area_sqft,
    $year_built,
    $parking_spaces,

    $imagesJSON,
    $featuresJSON,
    $balcony_facing,
    $facing,

    $floor_number,
    $price_per_sqft,

    $agent_name,
    $agent_email,
    $agent_phone
);


    if ($stmt->execute()) {
        echo json_encode(["success" => true, "id" => $stmt->insert_id]);
    } else {
        http_response_code(500);
        echo json_encode(["error" => $stmt->error]);
    }

    $stmt->close();
    $conn->close();
    exit;
}


// ================= GET: ALL PROPERTIES =================
if ($method === 'GET' && !isset($_GET['id'])) {

    $type = $_GET['type'] ?? '';
    $status = $_GET['status'] ?? '';
    $city = $_GET['city'] ?? '';
    $minPrice = $_GET['minPrice'] ?? '';
    $maxPrice = $_GET['maxPrice'] ?? '';
    $bedrooms = $_GET['bedrooms'] ?? '';
    $search = $_GET['search'] ?? '';

    $sql = "SELECT * FROM properties WHERE 1=1";

    if ($type) $sql .= " AND type='" . $conn->real_escape_string($type) . "'";
    if ($status) $sql .= " AND status='" . $conn->real_escape_string($status) . "'";
    if ($city) $sql .= " AND city LIKE '%" . $conn->real_escape_string($city) . "%'";
    if ($minPrice) $sql .= " AND price >= " . floatval($minPrice);
    if ($maxPrice) $sql .= " AND price <= " . floatval($maxPrice);
    if ($bedrooms) $sql .= " AND bedrooms >= " . intval($bedrooms);

    if ($search) {
        $s = $conn->real_escape_string($search);
        $sql .= " AND (title LIKE '%$s%' OR description LIKE '%$s%' OR address LIKE '%$s%')";
    }

    $sql .= " ORDER BY created_at DESC";

    $result = $conn->query($sql);
    $rows = [];

    if ($result) {
        while ($row = $result->fetch_assoc()) {
            $rows[] = $row;
        }
    }

    echo json_encode($rows);
    $conn->close();
    exit;
}


// ================= GET: SINGLE PROPERTY =================
if ($method === 'GET' && isset($_GET['id'])) {

    $id = intval($_GET['id']);

    $stmt = $conn->prepare("SELECT * FROM properties WHERE id = ?");
    $stmt->bind_param("i", $id);
    $stmt->execute();

    $result = $stmt->get_result();

    if ($result->num_rows === 0) {
        http_response_code(404);
        echo json_encode(["error" => "Property not found"]);
    } else {
        echo json_encode($result->fetch_assoc());
    }

    $stmt->close();
    $conn->close();
    exit;
}

http_response_code(405);
echo json_encode(["error" => "Method not allowed"]);
