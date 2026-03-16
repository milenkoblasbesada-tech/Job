<?php
require_once 'config.php';

$db = getDB();
$action = $_GET['action'] ?? 'list';

if ($action === 'list') {
    $where = ['e.activo = 1'];
    $params = [];
    $types = '';

    if (!empty($_GET['q'])) {
        $where[] = '(e.titulo LIKE ? OR e.descripcion LIKE ?)';
        $q = '%' . $_GET['q'] . '%';
        $params[] = $q; $params[] = $q;
        $types .= 'ss';
    }
    if (!empty($_GET['ciudad'])) {
        $where[] = 'e.ciudad LIKE ?';
        $params[] = '%' . $_GET['ciudad'] . '%';
        $types .= 's';
    }
    if (!empty($_GET['categoria'])) {
        $where[] = 'e.categoria_id = ?';
        $params[] = (int)$_GET['categoria'];
        $types .= 'i';
    }
    if (!empty($_GET['modalidad'])) {
        $where[] = 'e.modalidad = ?';
        $params[] = $_GET['modalidad'];
        $types .= 's';
    }
    if (!empty($_GET['jornada'])) {
        $where[] = 'e.jornada = ?';
        $params[] = $_GET['jornada'];
        $types .= 's';
    }

    $whereStr = implode(' AND ', $where);
    $sql = "SELECT e.*, emp.nombre_empresa, emp.verificada, emp.rating, emp.total_evaluaciones,
                   emp.logo, c.nombre as categoria_nombre,
                   TIMESTAMPDIFF(MINUTE, e.publicado_en, NOW()) as minutos_ago
            FROM empleos e
            JOIN empresas emp ON e.empresa_id = emp.id
            LEFT JOIN categorias c ON e.categoria_id = c.id
            WHERE $whereStr
            ORDER BY e.destacado DESC, e.urgente DESC, e.publicado_en DESC
            LIMIT 50";

    $stmt = $db->prepare($sql);
    if ($types && $params) {
        $stmt->bind_param($types, ...$params);
    }
    $stmt->execute();
    $result = $stmt->get_result();
    $jobs = [];
    while ($row = $result->fetch_assoc()) {
        $row['tiempo'] = formatTiempo($row['minutos_ago']);
        $jobs[] = $row;
    }
    echo json_encode(['success' => true, 'data' => $jobs, 'total' => count($jobs)]);

} elseif ($action === 'detail') {
    $id = (int)($_GET['id'] ?? 0);
    $db->query("UPDATE empleos SET vistas = vistas + 1 WHERE id = $id");
    $sql = "SELECT e.*, emp.nombre_empresa, emp.verificada, emp.rating, emp.total_evaluaciones,
                   emp.logo, emp.descripcion as empresa_descripcion, emp.sector,
                   c.nombre as categoria_nombre
            FROM empleos e
            JOIN empresas emp ON e.empresa_id = emp.id
            LEFT JOIN categorias c ON e.categoria_id = c.id
            WHERE e.id = ? AND e.activo = 1";
    $stmt = $db->prepare($sql);
    $stmt->bind_param('i', $id);
    $stmt->execute();
    $job = $stmt->get_result()->fetch_assoc();
    echo json_encode(['success' => true, 'data' => $job]);

} elseif ($action === 'categorias') {
    $result = $db->query("SELECT c.*, COUNT(e.id) as total FROM categorias c LEFT JOIN empleos e ON c.id = e.categoria_id AND e.activo=1 GROUP BY c.id ORDER BY total DESC");
    $cats = [];
    while ($row = $result->fetch_assoc()) $cats[] = $row;
    echo json_encode(['success' => true, 'data' => $cats]);

} elseif ($action === 'apply' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);
    $empleo_id = (int)($data['empleo_id'] ?? 0);
    $nombre = $db->real_escape_string($data['nombre'] ?? '');
    $email = $db->real_escape_string($data['email'] ?? '');
    $carta = $db->real_escape_string($data['carta'] ?? '');

    if (!$empleo_id || !$nombre || !$email) {
        echo json_encode(['success' => false, 'message' => 'Datos incompletos']);
        exit;
    }
    // Insertar postulación simple (sin autenticación completa)
    $sql = "INSERT INTO postulaciones_rapidas (empleo_id, nombre, email, carta_presentacion) VALUES (?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE carta_presentacion = VALUES(carta_presentacion)";
    // Tabla simplificada para demo
    $db->query("CREATE TABLE IF NOT EXISTS postulaciones_rapidas (
        id INT AUTO_INCREMENT PRIMARY KEY,
        empleo_id INT NOT NULL,
        nombre VARCHAR(100),
        email VARCHAR(150),
        carta_presentacion TEXT,
        postulado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY uq (empleo_id, email)
    )");
    $stmt = $db->prepare("INSERT IGNORE INTO postulaciones_rapidas (empleo_id, nombre, email, carta_presentacion) VALUES (?,?,?,?)");
    $stmt->bind_param('isss', $empleo_id, $nombre, $email, $carta);
    $ok = $stmt->execute();
    echo json_encode(['success' => $ok, 'message' => $ok ? 'Postulación enviada exitosamente' : 'Ya postulaste a este empleo']);
}

function formatTiempo($minutos) {
    if ($minutos < 60) return "Hace $minutos minutos";
    if ($minutos < 1440) return "Hace " . floor($minutos/60) . " horas";
    return "Hace " . floor($minutos/1440) . " días";
}
