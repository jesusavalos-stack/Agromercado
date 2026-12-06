<?php
header("Content-Type: application/json; charset=UTF-8");
header("Cache-Control: no-store, no-cache, must-revalidate, max-age=0");
require 'conexion.php';

$db = isset($conn) ? $conn : ($conexion ?? null);
$nombre = trim($_GET['vendedor'] ?? '');

if (!$db) {
    echo json_encode(["exito" => false, "mensaje" => "Sin conexión a MySQL."]);
    exit();
}

// Buscar vendedor (si hay repetidos con el mismo nombre, prioriza el que tiene productos o el más reciente)
if ($nombre !== '') {
    $stmt = $db->prepare(
        "SELECT v.* FROM vendedores v
         LEFT JOIN productos p ON p.vendedor_id = v.id
         WHERE LOWER(TRIM(v.nombre)) = LOWER(TRIM(?))
         GROUP BY v.id
         ORDER BY COUNT(p.id) DESC, v.id DESC
         LIMIT 1"
    );
    $stmt->bind_param("s", $nombre);
    $stmt->execute();
    $vendedor = $stmt->get_result()->fetch_assoc();
    $stmt->close();
} else {
    $res = $db->query("SELECT * FROM vendedores ORDER BY id ASC LIMIT 1");
    $vendedor = $res ? $res->fetch_assoc() : null;
}

if (!$vendedor) {
    echo json_encode(["exito" => false, "mensaje" => "Vendedor no encontrado."]);
    exit();
}

$vendedor_id = intval($vendedor['id']);
$vendedor_nombre = $vendedor['nombre'];

// 1. Obtener reseñas del vendedor
$tablaResenas = null;
foreach (['resenas', 'reseñas'] as $candidata) {
    $chk = $db->query("SHOW TABLES LIKE '$candidata'");
    if ($chk && $chk->num_rows > 0) {
        $tablaResenas = $candidata;
        break;
    }
}

$reseñas = [];
$suma = 0;
$total = 0;

if ($tablaResenas) {
    $colsRes = $db->query("SHOW COLUMNS FROM `$tablaResenas`");
    $cols = [];
    while ($c = $colsRes->fetch_assoc()) {
        $cols[] = $c['Field'];
    }

    if (in_array('vendedor_id', $cols)) {
        $stmtR = $db->prepare("SELECT * FROM `$tablaResenas` WHERE vendedor_id = ? ORDER BY id DESC");
        $stmtR->bind_param("i", $vendedor_id);
    } elseif (in_array('id_vendedor', $cols)) {
        $stmtR = $db->prepare("SELECT * FROM `$tablaResenas` WHERE id_vendedor = ? ORDER BY id DESC");
        $stmtR->bind_param("i", $vendedor_id);
    } else {
        $stmtR = $db->prepare("SELECT * FROM `$tablaResenas` WHERE LOWER(TRIM(vendedor)) = LOWER(TRIM(?)) ORDER BY id DESC");
        $stmtR->bind_param("s", $vendedor_nombre);
    }
    $stmtR->execute();
    $resR = $stmtR->get_result();

    while ($r = $resR->fetch_assoc()) {
        $cal = intval(
            $r['calificacion'] ?? $r['estrellas'] ?? $r['puntuacion'] ?? $r['valoracion'] ?? $r['rating'] ?? $r['nota'] ?? 5
        );
        $cal = max(1, min(5, $cal));
        $suma += $cal;
        $total++;

        $reseñas[] = [
            "usuario"      => $r['usuario'] ?? $r['nombre'] ?? $r['cliente'] ?? 'Usuario',
            "calificacion" => $cal,
            "estrellas"    => str_repeat("★", $cal) . str_repeat("☆", 5 - $cal),
            "texto"        => $r['comentario'] ?? $r['texto'] ?? $r['resena'] ?? $r['reseña'] ?? ''
        ];
    }
    $stmtR->close();
}

$promedio = ($total > 0)
    ? round($suma / $total, 1)
    : round(floatval($vendedor['calificacion'] ?? 5.0), 1);

if ($total > 0 && array_key_exists('calificacion', $vendedor)) {
    $stmtSync = $db->prepare("UPDATE vendedores SET calificacion = ? WHERE id = ?");
    $stmtSync->bind_param("di", $promedio, $vendedor_id);
    $stmtSync->execute();
    $stmtSync->close();
}

$estrellasLlenas = max(1, min(5, intval(round($promedio))));
$estrellasTexto = str_repeat("★", $estrellasLlenas) . str_repeat("☆", 5 - $estrellasLlenas);

// 2. Obtener productos del vendedor (usando `vendedor_id` e `imagen_url`)
$productos = [];
$stmtP = $db->prepare("SELECT * FROM productos WHERE vendedor_id = ? ORDER BY id DESC");
if ($stmtP) {
    $stmtP->bind_param("i", $vendedor_id);
    $stmtP->execute();
    $resP = $stmtP->get_result();

    while ($p = $resP->fetch_assoc()) {
        $productos[] = [
            "id"     => intval($p['id']),
            "nombre" => $p['nombre'] ?? 'Producto',
            "precio" => floatval($p['precio'] ?? 0),
            "unidad" => $p['unidad'] ?? 'kg',
            "stock"  => intval($p['stock'] ?? 0),
            "imagen" => $p['imagen_url'] ?? $p['imagen'] ?? $p['foto'] ?? ''
        ];
    }
    $stmtP->close();
}

echo json_encode([
    "exito" => true,
    "vendedor" => [
        "id"            => $vendedor_id,
        "nombre"        => $vendedor['nombre'],
        "descripcion"   => $vendedor['descripcion'] ?? 'Productor local CBTA 197',
        "ubicacion"     => $vendedor['ubicacion'] ?? 'Providencia, Ciudad Obregón, Sonora',
        "telefono"      => $vendedor['telefono'] ?? '644-000-0000',
        "correo"        => $vendedor['correo'] ?? 'ventas@cbta197.edu.mx',
        "horario"       => $vendedor['horario'] ?? 'Lunes a viernes, 8:00 a. m. a 2:00 p. m.',
        "calificacion"  => number_format($promedio, 1),
        "estrellas"     => $estrellasTexto,
        "total_resenas" => $total,
        "reseñas"       => $reseñas,
        "productos"     => $productos
    ]
]);
?>