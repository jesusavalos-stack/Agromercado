document.addEventListener("DOMContentLoaded", () => {
    const btnPerfil = document.getElementById("btn-perfil-usuario");
    const dropdown = document.getElementById("dropdown-perfil");
    const etiquetaNav = document.getElementById("etiqueta-usuario-nav");
    const nombreEl = document.getElementById("perfil-nav-nombre");
    const correoEl = document.getElementById("perfil-nav-correo");
    const datosAdminEl = document.getElementById("perfil-nav-datos-admin");
    const linkAdmin = document.getElementById("link-panel-admin");
    const linkLogin = document.getElementById("link-iniciar-sesion");
    const btnCerrarSesion = document.getElementById("btn-cerrar-sesion");

    if (!btnPerfil || !dropdown) return;

    function cargarDatosPerfil() {
        const usuario = JSON.parse(localStorage.getItem("usuarioAgro"));
        const perfilAdmin = JSON.parse(localStorage.getItem("perfilAdminAgro"));

        if (usuario || perfilAdmin) {
            const nombreMostrar = perfilAdmin?.nombre || usuario?.nombre || "Usuario AgroMercado";
            const correoMostrar = perfilAdmin?.correo || usuario?.correo || "";

            if (etiquetaNav) etiquetaNav.textContent = nombreMostrar.split(" ")[0];
            if (nombreEl) nombreEl.textContent = nombreMostrar;
            if (correoEl) correoEl.textContent = correoMostrar || "Sesión activa";

            if (datosAdminEl) {
                if (perfilAdmin) {
                    datosAdminEl.style.display = "block";
                    datosAdminEl.innerHTML = `
                        <div><strong>Rol:</strong> Administrador / Vendedor</div>
                        ${perfilAdmin.ubicacion ? `<div><strong>Ubicación:</strong> ${perfilAdmin.ubicacion}</div>` : ""}
                        ${perfilAdmin.telefono ? `<div><strong>Tel:</strong> ${perfilAdmin.telefono}</div>` : ""}
                    `;
                } else {
                    datosAdminEl.style.display = "none";
                }
            }

            if (linkAdmin) {
                linkAdmin.style.display = "flex";
                if (perfilAdmin) {
                    linkAdmin.href = "ver-admin.html";
                    linkAdmin.textContent = "🛠️ Ver admin";
                } else {
                    linkAdmin.href = "crear-perfil-admin.html";
                    linkAdmin.textContent = "➕ Crear admin";
                }
            }
            if (linkLogin) linkLogin.style.display = "none";
            if (btnCerrarSesion) btnCerrarSesion.style.display = "flex";
        } else {
            if (etiquetaNav) etiquetaNav.textContent = "Perfil";
            if (nombreEl) nombreEl.textContent = "Invitado";
            if (correoEl) correoEl.textContent = "No has iniciado sesión";
            if (datosAdminEl) datosAdminEl.style.display = "none";
            if (linkAdmin) {
                linkAdmin.style.display = "none";
            }
            if (linkLogin) linkLogin.style.display = "flex";
            if (btnCerrarSesion) btnCerrarSesion.style.display = "none";
        }
    }

    btnPerfil.addEventListener("click", (e) => {
        e.stopPropagation();
        cargarDatosPerfil();
        dropdown.classList.toggle("abierto");
    });

    document.addEventListener("click", (e) => {
        if (!dropdown.contains(e.target) && !btnPerfil.contains(e.target)) {
            dropdown.classList.remove("abierto");
        }
    });

    if (btnCerrarSesion) {
        btnCerrarSesion.addEventListener("click", () => {
            localStorage.removeItem("usuarioAgro");
            localStorage.removeItem("perfilAdminAgro");
            dropdown.classList.remove("abierto");
            window.location.href = "iniciar sesion/Login.html";
        });
    }

    cargarDatosPerfil();
});