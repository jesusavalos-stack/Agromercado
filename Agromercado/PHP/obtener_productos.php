<?php
header("Content-Type: application/json; charset=UTF-8");
require 'conexion.php';

$db = null;
if (isset($conexion) && $conexion instanceof mysqli) {
    $db = $conexion;
} elseif (isset($conn) && $conn instanceof mysqli) {
    $db = $conn;
} elseif (isset($mysqli) && $mysqli instanceof mysqli) {
    $db = $mysqli;
}

$productos = [];

if ($db) {
    $sql = "SELECT 
                p.id,
                p.nombre,
                p.precio,
                p.unidad,
                p.stock,
                p.imagen_url,
                p.imagen_url AS imagen,
                p.calificacion,
                COALESCE(v.nombre, 'Huerta Escolar') AS vendedor
            FROM productos p
            LEFT JOIN vendedores v ON p.vendedor_id = v.id
            ORDER BY p.id DESC";

    $resultado = $db->query($sql);
    if ($resultado) {
        while ($fila = $resultado->fetch_assoc()) {
            $productos[] = $fila;
        }
    }
}

echo json_encode($productos, JSON_UNESCAPED_UNICODE);
?>