document.addEventListener("DOMContentLoaded", () => {
    const panelCarrito = document.getElementById("panel-carrito");
    const fondoCarrito = document.getElementById("fondo-carrito");

    function obtenerCarrito() {
        return JSON.parse(localStorage.getItem("carritoAgro")) || [];
    }

    async function procesarCompraDirecta(btnFinalizar) {
        const carrito = obtenerCarrito();
        if (carrito.length === 0) {
            alert("Tu carrito está vacío.");
            return;
        }

        const usuarioSesion = JSON.parse(localStorage.getItem("usuarioAgro")) || {};
        const perfilAdmin   = JSON.parse(localStorage.getItem("perfilAdminAgro")) || {};
        const ubicacionObj  = JSON.parse(localStorage.getItem("ubicacionAgroObj")) || {};

        const clienteNombre = (usuarioSesion.nombre || perfilAdmin.nombre || "Cliente General").trim();
        const direccion     = (ubicacionObj.resumen || "Providencia, Cajeme").trim();
        const total         = carrito.reduce(
            (acc, item) => acc + (parseFloat(item.precio) * parseInt(item.cantidad, 10)),
            0
        );

        const textoOriginal = btnFinalizar ? btnFinalizar.textContent : "Finalizar compra";
        if (btnFinalizar) {
            btnFinalizar.disabled = true;
            btnFinalizar.textContent = "Procesando...";
        }

        try {
            const resp = await fetch("PHP/guardar_pedido.php", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    usuario_id: usuarioSesion.id || null,
                    cliente_nombre: clienteNombre,
                    direccion_entrega: direccion,
                    metodo_pago: "Efectivo",
                    total: total,
                    productos: carrito
                })
            });

            const texto = await resp.text();
            let res;
            try {
                res = JSON.parse(texto);
            } catch (_) {
                alert("Error en PHP/guardar_pedido.php:\n" + texto);
                return;
            }

            if (!res.exito) {
                alert("No se pudo guardar el pedido: " + (res.mensaje || "Error desconocido"));
                return;
            }

            localStorage.removeItem("carritoAgro");
            if (panelCarrito) panelCarrito.classList.remove("activo");
            if (fondoCarrito) fondoCarrito.classList.remove("activo");

            alert(`¡Compra realizada! Pedido #${res.pedido_id} registrado.`);
            window.location.reload();
        } catch (err) {
            alert("Error de conexión con el servidor: " + err.message);
        } finally {
            if (btnFinalizar) {
                btnFinalizar.disabled = false;
                btnFinalizar.textContent = textoOriginal;
            }
        }
    }

    document.addEventListener("click", (e) => {
        const btn = e.target.closest("#btn-finalizar");
        if (btn) {
            e.preventDefault();
            e.stopPropagation();
            procesarCompraDirecta(btn);
        }
    }, true);
});