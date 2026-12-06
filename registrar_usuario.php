<?php
header("Content-Type: application/json; charset=UTF-8");
require 'conexion.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(["exito" => false, "mensaje" => "Método no permitido."]);
    exit();
}

$datos = json_decode(file_get_contents("php://input"), true);

$nombre   = trim($datos['nombre'] ?? '');
$correo   = trim($datos['correo'] ?? ($datos['email'] ?? ''));
$telefono = trim($datos['telefono'] ?? '');
$pass     = trim($datos['contrasena'] ?? ($datos['password'] ?? ''));

if ($nombre === '' || $correo === '' || $pass === '') {
    echo json_encode(["exito" => false, "mensaje" => "Completa todos los campos obligatorios."]);
    exit();
}

$check = $conn->prepare("SELECT id FROM usuarios WHERE correo = ?");
$check->bind_param("s", $correo);
$check->execute();
$check->store_result();

if ($check->num_rows > 0) {
    echo json_encode(["exito" => false, "mensaje" => "Este correo ya está registrado."]);
    exit();
}
$check->close();

$hash = password_hash($pass, PASSWORD_DEFAULT);
$stmt = $conn->prepare("INSERT INTO usuarios (nombre, correo, password_hash, telefono) VALUES (?, ?, ?, ?)");
$stmt->bind_param("ssss", $nombre, $correo, $hash, $telefono);

if ($stmt->execute() && $stmt->affected_rows > 0) {
    echo json_encode(["exito" => true, "mensaje" => "Usuario registrado correctamente."]);
} else {
    echo json_encode(["exito" => false, "mensaje" => "Error al guardar en MySQL: " . $stmt->error]);
}

$stmt->close();
$conn->close();
?>