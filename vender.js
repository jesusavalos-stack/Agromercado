document.addEventListener("DOMContentLoaded", () => {
    const formulario = document.getElementById("form-vender-producto") || document.querySelector("#contenido form");
    if (!formulario) return;

    const perfilAdmin = JSON.parse(localStorage.getItem("perfilAdminAgro")) || {};

    const inVendedor  = document.getElementById("nombre-vendedor");
    const inTelefono  = document.getElementById("telefono-vendedor");
    const inCorreo    = document.getElementById("correo-vendedor");
    const inUbicacion = document.getElementById("ubicacion-vendedor");

    if (inVendedor && !inVendedor.value && perfilAdmin.nombre) inVendedor.value = perfilAdmin.nombre;
    if (inTelefono && !inTelefono.value && perfilAdmin.telefono) inTelefono.value = perfilAdmin.telefono;
    if (inCorreo && !inCorreo.value && perfilAdmin.correo) inCorreo.value = perfilAdmin.correo;
    if (inUbicacion && perfilAdmin.ubicacion) inUbicacion.value = perfilAdmin.ubicacion;

    formulario.addEventListener("submit", async (e) => {
        e.preventDefault();
        e.stopPropagation();

        const btnSubmit = formulario.querySelector("button[type='submit']");
        const textoOriginal = btnSubmit ? btnSubmit.textContent : "Publicar producto";
        if (btnSubmit) {
            btnSubmit.disabled = true;
            btnSubmit.textContent = "Publicando...";
        }

        const datos = new FormData(formulario);

        if (!datos.get("nombre_vendedor")) {
            datos.set("nombre_vendedor", (inVendedor?.value || perfilAdmin.nombre || "Huerta Escolar").trim());
        }
        if (!datos.get("telefono")) {
            datos.set("telefono", (inTelefono?.value || perfilAdmin.telefono || "644-000-0000").trim());
        }
        if (!datos.get("correo")) {
            datos.set("correo", (inCorreo?.value || perfilAdmin.correo || "ventas@cbta197.edu.mx").trim());
        }
        if (!datos.get("ubicacion")) {
            datos.set("ubicacion", (inUbicacion?.value || perfilAdmin.ubicacion || "Providencia, Ciudad Obregón, Sonora").trim());
        }
        datos.set("descripcion", perfilAdmin.descripcion || "Productor local CBTA 197");
        datos.set("horario", perfilAdmin.horario || "Lunes a viernes, 8:00 a. m. a 2:00 p. m.");

        try {
            const respuesta = await fetch("PHP/guardar_producto.php", {
                method: "POST",
                body: datos
            });

            const texto = await respuesta.text();
            let resultado;
            try {
                resultado = JSON.parse(texto);
            } catch (_) {
                alert("Respuesta inesperada del servidor:\n" + texto);
                if (btnSubmit) {
                    btnSubmit.disabled = false;
                    btnSubmit.textContent = textoOriginal;
                }
                return;
            }

            if (!resultado.exito) {
                alert("Error al guardar: " + resultado.mensaje);
                if (btnSubmit) {
                    btnSubmit.disabled = false;
                    btnSubmit.textContent = textoOriginal;
                }
                return;
            }

            alert("¡Producto guardado y publicado!");
            window.location.href = "index.html";
        } catch (err) {
            alert("No se pudo conectar con PHP/guardar_producto.php: " + err.message);
            if (btnSubmit) {
                btnSubmit.disabled = false;
                btnSubmit.textContent = textoOriginal;
            }
        }
    });
});