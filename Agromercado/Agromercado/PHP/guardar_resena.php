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

$vendedor_nombre = trim($datos['vendedor'] ?? '');
$usuario         = trim($datos['usuario'] ?? 'Cliente');
$calificacion    = max(1, min(5, intval($datos['calificacion'] ?? 5)));
$comentario      = trim($datos['comentario'] ?? '');

if ($vendedor_nombre === '' || $comentario === '') {
    echo json_encode(["exito" => false, "mensaje" => "Faltan datos de la reseña."]);
    exit();
}

$tablaResenas = null;
foreach (['resenas', 'reseñas'] as $candidata) {
    $chk = $db->query("SHOW TABLES LIKE '$candidata'");
    if ($chk && $chk->num_rows > 0) {
        $tablaResenas = $candidata;
        break;
    }
}

if (!$tablaResenas) {
    echo json_encode(["exito" => false, "mensaje" => "No existe la tabla resenas en MySQL."]);
    exit();
}

$stmtV = $db->prepare("SELECT id FROM vendedores WHERE TRIM(nombre) = ? LIMIT 1");
$stmtV->bind_param("s", $vendedor_nombre);
$stmtV->execute();
$filaV = $stmtV->get_result()->fetch_assoc();
$stmtV->close();

if (!$filaV) {
    echo json_encode(["exito" => false, "mensaje" => "Vendedor no encontrado."]);
    exit();
}
$vendedor_id = intval($filaV['id']);

$colsRes = $db->query("SHOW COLUMNS FROM `$tablaResenas`");
$cols = [];
while ($c = $colsRes->fetch_assoc()) {
    if ($c['Field'] !== 'id') $cols[] = $c['Field'];
}

$mapa = [
    'vendedor_id'  => $vendedor_id,
    'id_vendedor'  => $vendedor_id,
    'vendedor'     => $vendedor_nombre,
    'usuario'      => $usuario,
    'nombre'       => $usuario,
    'cliente'      => $usuario,
    'calificacion' => $calificacion,
    'estrellas'    => $calificacion,
    'puntuacion'   => $calificacion,
    'valoracion'   => $calificacion,
    'rating'       => $calificacion,
    'nota'         => $calificacion,
    'comentario'   => $comentario,
    'texto'        => $comentario,
    'resena'       => $comentario,
    'reseña'       => $comentario
];

$campos = [];
$valores = [];
$tipos = "";
$colsEnteras = ['vendedor_id', 'id_vendedor', 'calificacion', 'estrellas', 'puntuacion', 'valoracion', 'rating', 'nota'];

foreach ($cols as $col) {
    if (array_key_exists($col, $mapa)) {
        $campos[] = "`$col`";
        $valores[] = $mapa[$col];
        $tipos .= in_array($col, $colsEnteras) ? "i" : "s";
    }
}

$ph = implode(", ", array_fill(0, count($campos), "?"));
$stmtIns = $db->prepare("INSERT INTO `$tablaResenas` (" . implode(", ", $campos) . ") VALUES ($ph)");
$stmtIns->bind_param($tipos, ...$valores);

if (!$stmtIns->execute()) {
    echo json_encode(["exito" => false, "mensaje" => "Error al guardar reseña: " . $stmtIns->error]);
    exit();
}
$stmtIns->close();

// Detectar columna real de calificación y filtro para recalcular promedio y conteo
$colCalif = 'calificacion';
foreach (['calificacion', 'estrellas', 'puntuacion', 'valoracion', 'rating', 'nota'] as $cCal) {
    if (in_array($cCal, $cols)) {
        $colCalif = $cCal;
        break;
    }
}

if (in_array('vendedor_id', $cols)) {
    $stmtAvg = $db->prepare("SELECT COUNT(*) AS total, AVG(`$colCalif`) AS promedio FROM `$tablaResenas` WHERE vendedor_id = ?");
    $stmtAvg->bind_param("i", $vendedor_id);
} elseif (in_array('id_vendedor', $cols)) {
    $stmtAvg = $db->prepare("SELECT COUNT(*) AS total, AVG(`$colCalif`) AS promedio FROM `$tablaResenas` WHERE id_vendedor = ?");
    $stmtAvg->bind_param("i", $vendedor_id);
} else {
    $stmtAvg = $db->prepare("SELECT COUNT(*) AS total, AVG(`$colCalif`) AS promedio FROM `$tablaResenas` WHERE TRIM(vendedor) = ?");
    $stmtAvg->bind_param("s", $vendedor_nombre);
}

$stmtAvg->execute();
$resAvg = $stmtAvg->get_result()->fetch_assoc();
$stmtAvg->close();

$totalResenas  = intval($resAvg['total'] ?? 1);
$nuevoPromedio = round(floatval($resAvg['promedio'] ?? $calificacion), 1);

$colsVendRes = $db->query("SHOW COLUMNS FROM vendedores LIKE 'calificacion'");
if ($colsVendRes && $colsVendRes->num_rows > 0) {
    $stmtUpd = $db->prepare("UPDATE vendedores SET calificacion = ? WHERE id = ?");
    $stmtUpd->bind_param("di", $nuevoPromedio, $vendedor_id);
    $stmtUpd->execute();
    $stmtUpd->close();
}

echo json_encode([
    "exito" => true,
    "mensaje" => "Reseña guardada y calificación actualizada.",
    "nueva_calificacion" => number_format($nuevoPromedio, 1),
    "total_resenas" => $totalResenas
]);
?>