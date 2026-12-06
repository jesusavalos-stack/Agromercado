document.addEventListener("DOMContentLoaded", () => {
    const rutaActual = window.location.pathname.toLowerCase();
    const esRegistro = rutaActual.includes("registro.html");
    const esLogin = rutaActual.includes("login.html");

    const contenedor = document.querySelector(".formulario-login") || document.body;
    const form = contenedor.querySelector("form");

    if (form) {
        form.removeAttribute("action");
        form.addEventListener("submit", procesarFormulario);
    }

    const botones = contenedor.querySelectorAll("button, input[type='submit'], a button");
    botones.forEach(btn => {
        const enlacePadre = btn.closest("a");
        if (enlacePadre) {
            enlacePadre.removeAttribute("href");
        }
        btn.addEventListener("click", procesarFormulario);
    });

    function mostrarMensaje(texto, esError = false) {
        let aviso = document.getElementById("aviso-registro-agro");
        if (!aviso) {
            aviso = document.createElement("p");
            aviso.id = "aviso-registro-agro";
            aviso.style.marginTop = "10px";
            aviso.style.padding = "8px 12px";
            aviso.style.borderRadius = "6px";
            aviso.style.fontSize = "14px";
            aviso.style.fontWeight = "bold";
            contenedor.appendChild(aviso);
        }
        aviso.textContent = texto;
        aviso.style.background = esError ? "#ffe5e5" : "#dff3ea";
        aviso.style.color = esError ? "#c0392b" : "#0e7a5a";
    }

    let enviando = false;

    async function procesarFormulario(e) {
        e.preventDefault();
        e.stopPropagation();

        if (enviando) return;

        const passInputs = Array.from(contenedor.querySelectorAll("input[type='password']"));
        const emailInput = contenedor.querySelector("input[type='email']");
        const textInputs = Array.from(contenedor.querySelectorAll("input[type='text']"));

        if (esRegistro) {
            const nombre = textInputs.map(i => i.value.trim()).filter(Boolean).join(" ") || "";
            const correo = emailInput
                ? emailInput.value.trim()
                : (textInputs[1]?.value.trim() || "");
            const password = passInputs[0]?.value || "";
            const confirmar = passInputs.length >= 2 ? passInputs[1].value : password;

            if (!nombre || !correo || !password) {
                mostrarMensaje("Llena todos los campos antes de continuar.", true);
                return;
            }

            if (passInputs.length >= 2 && password !== confirmar) {
                mostrarMensaje("Las contraseñas no coinciden.", true);
                return;
            }

            enviando = true;
            mostrarMensaje("Guardando cuenta...");

            try {
                const respuesta = await fetch("../PHP/registrar_usuario.php", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ nombre, correo, password })
                });

                const resultado = await respuesta.json();

                if (!resultado.exito) {
                    mostrarMensaje(resultado.mensaje || "No se pudo registrar la cuenta.", true);
                    enviando = false;
                    return;
                }

                localStorage.setItem("usuarioAgro", JSON.stringify({
                    id: resultado.usuario_id || Date.now(),
                    nombre,
                    correo
                }));
                localStorage.removeItem("perfilAdminAgro");

                mostrarMensaje("¡Cuenta creada! Entrando a AgroMercado...");
                window.location.href = "../index.html";
            } catch (error) {
                console.error(error);
                mostrarMensaje("Error al conectar con PHP/registrar_usuario.php.", true);
                enviando = false;
            }
        } else if (esLogin) {
            const correo = emailInput
                ? emailInput.value.trim()
                : (textInputs[0]?.value.trim() || "");
            const password = passInputs[0]?.value || "";

            if (!correo || !password) {
                mostrarMensaje("Ingresa correo y contraseña.", true);
                return;
            }

            enviando = true;
            try {
                const respuesta = await fetch("../PHP/login.php", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ correo, password })
                });

                const resultado = await respuesta.json();

                if (!resultado.exito) {
                    mostrarMensaje(resultado.mensaje || "Datos incorrectos.", true);
                    enviando = false;
                    return;
                }

                localStorage.setItem("usuarioAgro", JSON.stringify(resultado.usuario || { correo }));
                window.location.href = "../index.html";
            } catch (error) {
                console.error(error);
                mostrarMensaje("Error de conexión con el servidor.", true);
                enviando = false;
            }
        }
    }
});