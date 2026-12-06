<?php
session_start();
header("Content-Type: application/json; charset=UTF-8");
require 'conexion.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(["exito" => false, "mensaje" => "Método no permitido."]);
    exit();
}

$datos = json_decode(file_get_contents("php://input"), true);

$correo = trim($datos['correo'] ?? ($datos['email'] ?? ''));
$pass   = trim($datos['contrasena'] ?? ($datos['password'] ?? ''));

if ($correo === '' || $pass === '') {
    echo json_encode(["exito" => false, "mensaje" => "Ingresa tu correo y contraseña."]);
    exit();
}

$stmt = $conn->prepare("SELECT id, nombre, correo, password_hash, rol, telefono FROM usuarios WHERE correo = ? LIMIT 1");
$stmt->bind_param("s", $correo);
$stmt->execute();
$resultado = $stmt->get_result();

if ($usuario = $resultado->fetch_assoc()) {
    if (password_verify($pass, $usuario['password_hash']) || $pass === $usuario['password_hash']) {
        unset($usuario['password_hash']);
        $_SESSION['usuario'] = $usuario;
        echo json_encode([
            "exito" => true,
            "mensaje" => "¡Bienvenido, " . $usuario['nombre'] . "!",
            "usuario" => $usuario
        ]);
    } else {
        echo json_encode(["exito" => false, "mensaje" => "Contraseña incorrecta."]);
    }
} else {
    echo json_encode(["exito" => false, "mensaje" => "El correo no existe en la base de datos."]);
}

$stmt->close();
$conn->close();
?>