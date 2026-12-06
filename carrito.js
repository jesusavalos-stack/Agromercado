document.addEventListener("DOMContentLoaded", () => {
    let carrito = JSON.parse(localStorage.getItem("carritoAgro")) || [];

    const panelCarrito = document.getElementById("panel-carrito");
    const fondoCarrito = document.getElementById("fondo-carrito");
    const btnAbrirCarrito = document.getElementById("btn-abrir-carrito");
    const btnCerrarCarrito = document.getElementById("btn-cerrar-carrito");
    const btnFinalizar = document.getElementById("btn-finalizar");
    const btnVaciar = document.getElementById("btn-vaciar");
    const listaCarrito = document.getElementById("lista-carrito");
    const contadorCarrito = document.getElementById("contador-carrito");
    const totalCarrito = document.getElementById("total-carrito");

    function guardarCarrito() {
        localStorage.setItem("carritoAgro", JSON.stringify(carrito));
        actualizarVistaCarrito();
    }

    function abrirCarrito() {
        if (panelCarrito) panelCarrito.classList.add("activo");
        if (fondoCarrito) fondoCarrito.classList.add("activo");
    }

    function cerrarCarrito() {
        if (panelCarrito) panelCarrito.classList.remove("activo");
        if (fondoCarrito) fondoCarrito.classList.remove("activo");
    }

    function actualizarVistaCarrito() {
        const totalUnidades = carrito.reduce((acc, item) => acc + item.cantidad, 0);
        const totalPrecio = carrito.reduce((acc, item) => acc + (item.precio * item.cantidad), 0);

        if (contadorCarrito) contadorCarrito.textContent = totalUnidades;
        if (totalCarrito) totalCarrito.textContent = `$${totalPrecio.toFixed(2)}`;

        if (!listaCarrito) return;

        if (carrito.length === 0) {
            listaCarrito.innerHTML = `<p class="carrito-vacio-msg">Tu carrito está vacío.</p>`;
            return;
        }

        listaCarrito.innerHTML = carrito.map((item, idx) => `
            <div class="item-carrito">
                <img class="item-carrito-img" src="${item.imagen || "IMG/LOGO-CBTA-COLOR.png"}" alt="${item.nombre}">
                <div class="item-carrito-info">
                    <strong class="item-carrito-nombre">${item.nombre}</strong>
                    <small class="item-carrito-precio">$${parseFloat(item.precio).toFixed(2)} c/u</small>
                    <div class="item-carrito-controles">
                        <button type="button" class="btn-restar-item" data-idx="${idx}">-</button>
                        <span>${item.cantidad}</span>
                        <button type="button" class="btn-sumar-item" data-idx="${idx}">+</button>
                    </div>
                </div>
                <button type="button" class="btn-eliminar-item" data-idx="${idx}" title="Quitar">✕</button>
            </div>
        `).join("");
    }

    document.addEventListener("click", (e) => {
        const btnAgregar = e.target.closest(".btn-carrito");
        if (btnAgregar) {
            e.preventDefault();
            e.stopPropagation();

            const card = btnAgregar.closest(".producto");
            if (!card) return;

            const id = card.dataset.id || card.querySelector("h3")?.textContent.trim();
            const nombre = card.dataset.nombre || card.querySelector("h3")?.textContent.trim() || "Producto";
            const precioTexto = card.dataset.precio || card.querySelector(".precio")?.textContent.replace(/[^0-9.]/g, "") || "0";
            const precio = parseFloat(precioTexto) || 0;
            const vendedor = card.dataset.vendedor || "Huerta Escolar";
            const imagen = card.dataset.imagen || card.querySelector("img")?.src || "";

            const existente = carrito.find(p => String(p.id) === String(id));
            if (existente) {
                existente.cantidad += 1;
            } else {
                carrito.push({ id, nombre, precio, vendedor, imagen, cantidad: 1 });
            }

            guardarCarrito();

            const textoOriginal = btnAgregar.innerHTML;
            btnAgregar.innerHTML = "✓ Agregado";
            btnAgregar.classList.add("btn-carrito-agregado");
            setTimeout(() => {
                btnAgregar.innerHTML = textoOriginal;
                btnAgregar.classList.remove("btn-carrito-agregado");
            }, 900);
            return;
        }

        const btnSumar = e.target.closest(".btn-sumar-item");
        if (btnSumar) {
            const idx = parseInt(btnSumar.dataset.idx, 10);
            if (carrito[idx]) {
                carrito[idx].cantidad += 1;
                guardarCarrito();
            }
            return;
        }

        const btnRestar = e.target.closest(".btn-restar-item");
        if (btnRestar) {
            const idx = parseInt(btnRestar.dataset.idx, 10);
            if (carrito[idx]) {
                carrito[idx].cantidad -= 1;
                if (carrito[idx].cantidad <= 0) carrito.splice(idx, 1);
                guardarCarrito();
            }
            return;
        }

        const btnEliminar = e.target.closest(".btn-eliminar-item");
        if (btnEliminar) {
            const idx = parseInt(btnEliminar.dataset.idx, 10);
            carrito.splice(idx, 1);
            guardarCarrito();
        }
    }, true);

    if (btnAbrirCarrito) btnAbrirCarrito.addEventListener("click", abrirCarrito);
    if (btnCerrarCarrito) btnCerrarCarrito.addEventListener("click", cerrarCarrito);
    if (fondoCarrito) fondoCarrito.addEventListener("click", cerrarCarrito);

    if (btnVaciar) {
        btnVaciar.addEventListener("click", () => {
            carrito = [];
            guardarCarrito();
        });
    }

    if (btnFinalizar) {
        btnFinalizar.addEventListener("click", () => {
            if (carrito.length === 0) {
                alert("Tu carrito está vacío.");
                return;
            }
            cerrarCarrito();
            const modalPago = document.getElementById("modal-pago");
            if (modalPago) {
                modalPago.classList.add("activo");
            }
        });
    }

    actualizarVistaCarrito();
});