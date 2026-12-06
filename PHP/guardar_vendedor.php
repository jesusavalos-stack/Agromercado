<?php
header("Content-Type: application/json; charset=UTF-8");
require 'conexion.php';

$db = isset($conn) ? $conn : ($conexion ?? null);

if (!$db) {
    echo json_encode(["exito" => false, "mensaje" => "Sin conexión a MySQL."]);
    exit();
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(["exito" => false, "mensaje" => "Método no permitido."]);
    exit();
}

$datos = json_decode(file_get_contents("php://input"), true);

$nombre      = trim($datos['nombre'] ?? '');
$descripcion = trim($datos['descripcion'] ?? 'Productor local CBTA 197');
$ubicacion   = trim($datos['ubicacion'] ?? 'Providencia, Ciudad Obregón, Sonora');
$telefono    = trim($datos['telefono'] ?? '');
$correo      = trim($datos['correo'] ?? '');
$horario     = trim($datos['horario'] ?? 'Lunes a viernes, 8:00 a. m. a 2:00 p. m.');

if ($nombre === '') {
    echo json_encode(["exito" => false, "mensaje" => "El nombre del vendedor es obligatorio."]);
    exit();
}

$stmtChk = $db->prepare("SELECT id FROM vendedores WHERE LOWER(TRIM(nombre)) = LOWER(TRIM(?)) LIMIT 1");
$stmtChk->bind_param("s", $nombre);
$stmtChk->execute();
$existe = $stmtChk->get_result()->fetch_assoc();
$stmtChk->close();

$colsRes = $db->query("SHOW COLUMNS FROM vendedores");
$cols = [];
while ($c = $colsRes->fetch_assoc()) {
    if ($c['Field'] !== 'id') $cols[] = $c['Field'];
}

$mapa = [
    'nombre'       => $nombre,
    'descripcion'  => $descripcion,
    'ubicacion'    => $ubicacion,
    'telefono'     => $telefono,
    'correo'       => $correo,
    'horario'      => $horario,
    'calificacion' => 5.0
];

if ($existe) {
    $id = intval($existe['id']);
    $sets = [];
    $vals = [];
    $tipos = "";
    foreach ($cols as $col) {
        if ($col !== 'calificacion' && array_key_exists($col, $mapa)) {
            $sets[] = "`$col` = ?";
            $vals[] = $mapa[$col];
            $tipos .= "s";
        }
    }
    $vals[] = $id;
    $tipos .= "i";
    $stmtUpd = $db->prepare("UPDATE vendedores SET " . implode(", ", $sets) . " WHERE id = ?");
    $stmtUpd->bind_param($tipos, ...$vals);
    $stmtUpd->execute();
    $stmtUpd->close();

    echo json_encode(["exito" => true, "vendedor_id" => $id, "mensaje" => "Perfil de vendedor actualizado en MySQL."]);
} else {
    $campos = [];
    $vals = [];
    $tipos = "";
    foreach ($cols as $col) {
        if (array_key_exists($col, $mapa)) {
            $campos[] = "`$col`";
            $vals[] = $mapa[$col];
            $tipos .= ($col === 'calificacion') ? "d" : "s";
        }
    }
    $ph = implode(", ", array_fill(0, count($campos), "?"));
    $stmtIns = $db->prepare("INSERT INTO vendedores (" . implode(", ", $campos) . ") VALUES ($ph)");
    $stmtIns->bind_param($tipos, ...$vals);
    $stmtIns->execute();
    $nuevoId = $db->insert_id;
    $stmtIns->close();

    echo json_encode(["exito" => true, "vendedor_id" => $nuevoId, "mensaje" => "Nuevo vendedor registrado en MySQL."]);
}
?>