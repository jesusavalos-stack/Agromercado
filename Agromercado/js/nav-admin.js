document.addEventListener("DOMContentLoaded", () => {
  const btnAdmin = document.getElementById("btn-admin");
  const usuarioActivo = JSON.parse(localStorage.getItem("usuarioAgro"));

  if (btnAdmin) {
    if (usuarioActivo && usuarioActivo.rol === "admin") {
      btnAdmin.style.display = "inline-block";
      btnAdmin.textContent = `Admin (${usuarioActivo.nombre.split(" ")[0]})`;
    } else if (usuarioActivo) {
      btnAdmin.textContent = "Cerrar sesión";
      btnAdmin.href = "#";
      btnAdmin.addEventListener("click", (e) => {
        e.preventDefault();
        localStorage.removeItem("usuarioAgro");
        alert("Sesión cerrada.");
        window.location.reload();
      });
    } else {
      btnAdmin.textContent = "Iniciar sesión";
      btnAdmin.href = "iniciar sesion/Login.html";
    }
  }
});