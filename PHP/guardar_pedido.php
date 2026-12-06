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

$usuario_id     = !empty($datos['usuario_id']) ? intval($datos['usuario_id']) : null;
$cliente_nombre = trim($datos['cliente_nombre'] ?? 'Cliente General');
$direccion      = trim($datos['direccion_entrega'] ?? 'Providencia, Cajeme');
$metodo_pago    = trim($datos['metodo_pago'] ?? 'Efectivo');
$total          = floatval($datos['total'] ?? 0);
$productos      = $datos['productos'] ?? [];

if (empty($productos) || $total <= 0) {
    echo json_encode(["exito" => false, "mensaje" => "El carrito está vacío o el total es inválido."]);
    exit();
}

// Validar que el usuario_id exista en `usuarios` para respetar la llave foránea
if ($usuario_id !== null) {
    $stmtChkU = $db->prepare("SELECT id FROM usuarios WHERE id = ? LIMIT 1");
    if ($stmtChkU) {
        $stmtChkU->bind_param("i", $usuario_id);
        $stmtChkU->execute();
        $resU = $stmtChkU->get_result();
        if (!$resU || $resU->num_rows === 0) {
            $usuario_id = null;
        }
        $stmtChkU->close();
    } else {
        $usuario_id = null;
    }
}

// Si venía vacío o no coincidía el ID, intentar localizar al usuario por su nombre
if ($usuario_id === null && $cliente_nombre !== '' && $cliente_nombre !== 'Cliente General') {
    $stmtNomU = $db->prepare("SELECT id FROM usuarios WHERE LOWER(TRIM(nombre)) = LOWER(TRIM(?)) LIMIT 1");
    if ($stmtNomU) {
        $stmtNomU->bind_param("s", $cliente_nombre);
        $stmtNomU->execute();
        $filaU = $stmtNomU->get_result()->fetch_assoc();
        if ($filaU) {
            $usuario_id = intval($filaU['id']);
        }
        $stmtNomU->close();
    }
}

function obtenerColumnasTabla($db, $tabla) {
    $cols = [];
    $res = $db->query("SHOW COLUMNS FROM `$tabla`");
    if ($res) {
        while ($fila = $res->fetch_assoc()) {
            if ($fila['Field'] !== 'id') {
                $cols[] = $fila['Field'];
            }
        }
    }
    return $cols;
}

$db->begin_transaction();

try {
    // 1. Auto-mapear columnas reales de `pedidos`
    $colsPedidos = obtenerColumnasTabla($db, "pedidos");
    $mapaPedido = [
        'usuario_id'        => $usuario_id,
        'cliente_nombre'    => $cliente_nombre,
        'nombre_cliente'    => $cliente_nombre,
        'cliente'           => $cliente_nombre,
        'direccion_entrega' => $direccion,
        'direccion'         => $direccion,
        'ubicacion'         => $direccion,
        'metodo_pago'       => $metodo_pago,
        'metodo'            => $metodo_pago,
        'total'             => $total,
        'monto_total'       => $total,
        'estado'            => 'Completado',
        'estatus'           => 'Completado'
    ];

    $camposP = [];
    $valoresP = [];
    $tiposP = "";

    foreach ($colsPedidos as $col) {
        if (array_key_exists($col, $mapaPedido) && $mapaPedido[$col] !== null) {
            $camposP[] = "`$col`";
            $valoresP[] = $mapaPedido[$col];
            if ($col === 'usuario_id') {
                $tiposP .= "i";
            } elseif ($col === 'total' || $col === 'monto_total') {
                $tiposP .= "d";
            } else {
                $tiposP .= "s";
            }
        }
    }

    if (empty($camposP)) {
        throw new Exception("No se encontraron columnas compatibles en la tabla pedidos.");
    }

    $placeholdersP = implode(", ", array_fill(0, count($camposP), "?"));
    $sqlPedido = "INSERT INTO pedidos (" . implode(", ", $camposP) . ") VALUES ($placeholdersP)";
    $stmtPedido = $db->prepare($sqlPedido);
    if (!$stmtPedido) {
        throw new Exception("Error SQL en pedidos: " . $db->error);
    }
    $stmtPedido->bind_param($tiposP, ...$valoresP);
    $stmtPedido->execute();
    $pedido_id = $db->insert_id;
    $stmtPedido->close();

    // 2. Auto-mapear columnas reales de `detalle_pedidos`
    $colsDetalle = obtenerColumnasTabla($db, "detalle_pedidos");
    $stmtStock = $db->prepare("UPDATE productos SET stock = GREATEST(0, stock - ?) WHERE id = ?");

    foreach ($productos as $item) {
        $prod_id  = intval($item['id'] ?? 0);
        $nombre   = trim($item['nombre'] ?? 'Producto');
        $cantidad = intval($item['cantidad'] ?? 1);
        $precio   = floatval($item['precio'] ?? 0);
        $subtotal = $cantidad * $precio;

        if (!empty($colsDetalle)) {
            $mapaDetalle = [
                'pedido_id'       => $pedido_id,
                'producto_id'     => $prod_id,
                'nombre_producto' => $nombre,
                'producto'        => $nombre,
                'nombre'          => $nombre,
                'cantidad'        => $cantidad,
                'precio_unitario' => $precio,
                'precio'          => $precio,
                'subtotal'        => $subtotal,
                'total'           => $subtotal
            ];

            $camposD = [];
            $valoresD = [];
            $tiposD = "";

            foreach ($colsDetalle as $col) {
                if (array_key_exists($col, $mapaDetalle)) {
                    $camposD[] = "`$col`";
                    $valoresD[] = $mapaDetalle[$col];
                    if (in_array($col, ['pedido_id', 'producto_id', 'cantidad'])) {
                        $tiposD .= "i";
                    } elseif (in_array($col, ['precio_unitario', 'precio', 'subtotal', 'total'])) {
                        $tiposD .= "d";
                    } else {
                        $tiposD .= "s";
                    }
                }
            }

            if (!empty($camposD)) {
                $placeholdersD = implode(", ", array_fill(0, count($camposD), "?"));
                $sqlDetalle = "INSERT INTO detalle_pedidos (" . implode(", ", $camposD) . ") VALUES ($placeholdersD)";
                $stmtDetalle = $db->prepare($sqlDetalle);
                if ($stmtDetalle) {
                    $stmtDetalle->bind_param($tiposD, ...$valoresD);
                    $stmtDetalle->execute();
                    $stmtDetalle->close();
                }
            }
        }

        // 3. Descontar stock en `productos`
        if ($stmtStock && $prod_id > 0) {
            $stmtStock->bind_param("ii", $cantidad, $prod_id);
            $stmtStock->execute();
        }
    }

    if ($stmtStock) $stmtStock->close();

    $db->commit();

    echo json_encode([
        "exito" => true,
        "mensaje" => "Pedido guardado correctamente.",
        "pedido_id" => $pedido_id
    ]);
} catch (Exception $e) {
    $db->rollback();
    echo json_encode([
        "exito" => false,
        "mensaje" => $e->getMessage()
    ]);
}
?>