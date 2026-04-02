<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');


define('DB_HOST', 'localhost');
define('DB_USER', 'root');
define('DB_PASS', 'root');
define('DB_NAME', 'pura_db');

function getConnection() {
    $conn = new mysqli(DB_HOST, DB_USER, DB_PASS, DB_NAME);
    if ($conn->connect_error) {
        die(json_encode(['success' => false, 'message' => 'Connexion échouée: ' . $conn->connect_error]));
    }
    $conn->set_charset('utf8mb4');
    return $conn;
}

$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';


if ($method === 'GET' && $action === 'reviews') {
    $conn = getConnection();
    $result = $conn->query("SELECT * FROM reviews ORDER BY created_at DESC LIMIT 10");
    $reviews = [];
    while ($row = $result->fetch_assoc()) {
        $reviews[] = $row;
    }
    echo json_encode(['success' => true, 'data' => $reviews]);
    $conn->close();
    exit;
}


if ($method === 'POST' && $action === 'contact') {
    $data = json_decode(file_get_contents('php://input'), true);
    
    $prenom  = htmlspecialchars(trim($data['prenom'] ?? ''));
    $nom     = htmlspecialchars(trim($data['nom'] ?? ''));
    $email   = filter_var(trim($data['email'] ?? ''), FILTER_SANITIZE_EMAIL);
    $saveur  = htmlspecialchars(trim($data['saveur'] ?? ''));
    $message = htmlspecialchars(trim($data['message'] ?? ''));

    if (!$prenom || !$nom || !$email || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        echo json_encode(['success' => false, 'message' => 'Données invalides.']);
        exit;
    }

    $conn = getConnection();
    $stmt = $conn->prepare("INSERT INTO contacts (prenom, nom, email, saveur, message) VALUES (?, ?, ?, ?, ?)");
    $stmt->bind_param('sssss', $prenom, $nom, $email, $saveur, $message);

    if ($stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'Message envoyé avec succès !']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Erreur lors de l\'enregistrement.']);
    }

    $stmt->close();
    $conn->close();
    exit;
}


if ($method === 'POST' && $action === 'review') {
    $data = json_decode(file_get_contents('php://input'), true);

    $prenom  = htmlspecialchars(trim($data['prenom'] ?? ''));
    $ville   = htmlspecialchars(trim($data['ville'] ?? ''));
    $note    = intval($data['note'] ?? 5);
    $avis    = htmlspecialchars(trim($data['avis'] ?? ''));

    if (!$prenom || !$avis || $note < 1 || $note > 5) {
        echo json_encode(['success' => false, 'message' => 'Données invalides.']);
        exit;
    }

    $conn = getConnection();
    $stmt = $conn->prepare("INSERT INTO reviews (prenom, ville, note, avis) VALUES (?, ?, ?, ?)");
    $stmt->bind_param('ssis', $prenom, $ville, $note, $avis);

    if ($stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'Avis ajouté avec succès !']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Erreur lors de l\'enregistrement.']);
    }

    $stmt->close();
    $conn->close();
    exit;
}

echo json_encode(['success' => false, 'message' => 'Action non reconnue.']);
?>