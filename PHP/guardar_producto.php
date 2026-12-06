<?php
header("Content-Type: application/json; charset=UTF-8");
require 'conexion.php';

$db = isset($conn) ? $conn : ($conexion ?? null);

if (!$db) {
    echo json_encode(["exito" => false, "mensaje" => "Sin conexión a la base de datos."]);
    exit();
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(["exito" => false, "mensaje" => "Método no permitido."]);
    exit();
}

$nombre_vendedor = trim($_POST['nombre_vendedor'] ?? 'Huerta Escolar');
$telefono        = trim($_POST['telefono'] ?? '644-000-0000');
$correo          = trim($_POST['correo'] ?? 'ventas@cbta197.edu.mx');
$ubicacion       = trim($_POST['ubicacion'] ?? 'Providencia, Ciudad Obregón, Sonora');
$descripcion     = trim($_POST['descripcion'] ?? 'Productor local CBTA 197');
$horario         = trim($_POST['horario'] ?? 'Lunes a viernes, 8:00 a. m. a 2:00 p. m.');
$nombre_producto = trim($_POST['nombre_producto'] ?? $_POST['nombre'] ?? '');
$precio          = floatval($_POST['precio'] ?? 0);
$unidad          = trim($_POST['unidad'] ?? 'kg');
$stock           = intval($_POST['stock'] ?? 10);

if ($nombre_producto === '' || $precio <= 0) {
    echo json_encode(["exito" => false, "mensaje" => "Nombre de producto o precio inválido."]);
    exit();
}

$imagen_url = "IMG/default.png";
if (isset($_FILES['imagen']) && $_FILES['imagen']['error'] === UPLOAD_ERR_OK) {
    $carpeta = "../IMG/";
    if (!is_dir($carpeta)) {
        mkdir($carpeta, 0777, true);
    }
    $ext = strtolower(pathinfo($_FILES['imagen']['name'], PATHINFO_EXTENSION));
    if (in_array($ext, ['jpg', 'jpeg', 'png', 'webp', 'gif'])) {
        $archivo = "prod_" . time() . "_" . rand(100, 999) . "." . $ext;
        if (move_uploaded_file($_FILES['imagen']['tmp_name'], $carpeta . $archivo)) {
            $imagen_url = "IMG/" . $archivo;
        }
    }
}

$vendedor_id = intval($_POST['vendedor_id'] ?? 0);

if ($vendedor_id === 0 && $nombre_vendedor !== '') {
    $stmtBuscar = $db->prepare("SELECT id FROM vendedores WHERE TRIM(nombre) = ? LIMIT 1");
    if ($stmtBuscar) {
        $stmtBuscar->bind_param("s", $nombre_vendedor);
        $stmtBuscar->execute();
        if ($fila = $stmtBuscar->get_result()->fetch_assoc()) {
            $vendedor_id = intval($fila['id']);
        }
        $stmtBuscar->close();
    }
}

if ($vendedor_id === 0) {
    $colsRes = $db->query("SHOW COLUMNS FROM vendedores");
    $cols = [];
    if ($colsRes) {
        while ($c = $colsRes->fetch_assoc()) {
            if ($c['Field'] !== 'id') {
                $cols[] = $c['Field'];
            }
        }
    }

    $valores = [
        'nombre'      => $nombre_vendedor,
        'descripcion' => $descripcion,
        'ubicacion'   => $ubicacion,
        'telefono'    => $telefono,
        'correo'      => $correo,
        'horario'     => $horario,
        'emoji'       => '🌱'
    ];

    $colsIns = [];
    $valsIns = [];
    $tipos = "";
    foreach ($cols as $col) {
        if (array_key_exists($col, $valores)) {
            $colsIns[] = "`$col`";
            $valsIns[] = $valores[$col];
            $tipos .= "s";
        }
    }

    if (!empty($colsIns)) {
        $ph = implode(", ", array_fill(0, count($colsIns), "?"));
        $stmtV = $db->prepare("INSERT INTO vendedores (" . implode(", ", $colsIns) . ") VALUES ($ph)");
        if ($stmtV) {
            $stmtV->bind_param($tipos, ...$valsIns);
            if ($stmtV->execute()) {
                $vendedor_id = $db->insert_id;
            }
            $stmtV->close();
        }
    }
}

if ($vendedor_id === 0) {
    $resFB = $db->query("SELECT id FROM vendedores ORDER BY id ASC LIMIT 1");
    if ($resFB && $f = $resFB->fetch_assoc()) {
        $vendedor_id = intval($f['id']);
    }
}

if ($vendedor_id === 0) {
    echo json_encode(["exito" => false, "mensaje" => "No se pudo obtener ni crear el ID del vendedor."]);
    exit();
}

$calificacion = 5.0;
$stmtProd = $db->prepare(
    "INSERT INTO productos (vendedor_id, nombre, precio, unidad, stock, imagen_url, calificacion)
     VALUES (?, ?, ?, ?, ?, ?, ?)"
);

if (!$stmtProd) {
    echo json_encode(["exito" => false, "mensaje" => "Error SQL: " . $db->error]);
    exit();
}

$stmtProd->bind_param("isdsisd", $vendedor_id, $nombre_producto, $precio, $unidad, $stock, $imagen_url, $calificacion);

if ($stmtProd->execute()) {
    echo json_encode([
        "exito" => true,
        "mensaje" => "Producto guardado correctamente.",
        "producto_id" => $db->insert_id
    ]);
} else {
    echo json_encode(["exito" => false, "mensaje" => "Error al guardar producto: " . $stmtProd->error]);
}
$stmtProd->close();
?>