<?php
header("Content-Type: application/json; charset=UTF-8");

$servidor = "localhost";
$usuario = "root";
$contrasena = "";
$base_datos = "agromercado_db";

$conn = new mysqli($servidor, $usuario, $contrasena, $base_datos);

if ($conn->connect_error) {
    http_response_code(500);
    echo json_encode([
        "exito" => false,
        "mensaje" => "Error de conexión a MySQL: " . $conn->connect_error
    ]);
    exit();
}

$conn->set_charset("utf8mb4");
$conexion = $conn;
?>