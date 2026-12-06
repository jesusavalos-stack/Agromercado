document.addEventListener("DOMContentLoaded", () => {
    const btnUbicacion = document.getElementById("btn-ubicacion");
    const textoUbicacion = document.getElementById("texto-ubicacion-actual");
    const modalUbicacion = document.getElementById("modal-ubicacion");
    const btnCerrarUbicacion = document.getElementById("btn-cerrar-ubicacion");
    const btnCancelarUbicacion = document.getElementById("btn-cancelar-ubicacion");
    const formUbicacion = document.getElementById("form-ubicacion");

    const datosUbicacion = JSON.parse(localStorage.getItem("ubicacionAgroObj"));
    if (textoUbicacion) {
        textoUbicacion.textContent = datosUbicacion?.resumen || "Providencia, Cajeme";
    }

    function abrirModalUbicacion() {
        if (!modalUbicacion) return;
        const guardada = JSON.parse(localStorage.getItem("ubicacionAgroObj"));
        if (guardada) {
            const inColonia = document.getElementById("input-colonia");
            const inDireccion = document.getElementById("input-direccion");
            const selCiudad = document.getElementById("select-ciudad");
            if (inColonia) inColonia.value = guardada.colonia || "";
            if (inDireccion) inDireccion.value = guardada.direccion || "";
            if (selCiudad && guardada.ciudad) selCiudad.value = guardada.ciudad;
        }
        modalUbicacion.classList.add("activo");
    }

    function cerrarModalUbicacion() {
        if (modalUbicacion) modalUbicacion.classList.remove("activo");
    }

    if (btnUbicacion) btnUbicacion.addEventListener("click", abrirModalUbicacion);
    if (btnCerrarUbicacion) btnCerrarUbicacion.addEventListener("click", cerrarModalUbicacion);
    if (btnCancelarUbicacion) btnCancelarUbicacion.addEventListener("click", cerrarModalUbicacion);

    if (modalUbicacion) {
        modalUbicacion.addEventListener("click", (e) => {
            if (e.target === modalUbicacion) cerrarModalUbicacion();
        });
    }

    if (formUbicacion) {
        formUbicacion.addEventListener("submit", (e) => {
            e.preventDefault();
            const colonia = document.getElementById("input-colonia")?.value.trim() || "";
            const direccion = document.getElementById("input-direccion")?.value.trim() || "";
            const ciudad = document.getElementById("select-ciudad")?.value || "Providencia, Cajeme";
            const resumen = colonia ? `${colonia}, ${ciudad}` : ciudad;

            localStorage.setItem("ubicacionAgroObj", JSON.stringify({
                colonia,
                direccion,
                ciudad,
                resumen
            }));

            if (textoUbicacion) textoUbicacion.textContent = resumen;
            cerrarModalUbicacion();
        });
    }

    let favoritos = JSON.parse(localStorage.getItem("favoritosAgro")) || [];

    const panelFavoritos = document.getElementById("panel-favoritos");
    const fondoFavoritos = document.getElementById("fondo-favoritos");
    const btnAbrirFavoritos = document.getElementById("btn-abrir-favoritos");
    const btnCerrarFavoritos = document.getElementById("btn-cerrar-favoritos");
    const listaFavoritos = document.getElementById("lista-favoritos");
    const contadorFavoritos = document.getElementById("contador-favoritos");

    function guardarFavoritos() {
        localStorage.setItem("favoritosAgro", JSON.stringify(favoritos));
        actualizarContadorYPanel();
        sincronizarBotonesCorazon();
    }

    function alternarFavorito(producto) {
        const existe = favoritos.some(item => item.nombre === producto.nombre);
        if (existe) {
            favoritos = favoritos.filter(item => item.nombre !== producto.nombre);
        } else {
            favoritos.push(producto);
        }
        guardarFavoritos();
    }

    function inyectarBotonesFavoritos() {
        const tarjetas = document.querySelectorAll(".productos .producto, .producto");
        tarjetas.forEach(tarjeta => {
            if (tarjeta.querySelector(".btn-fav-card")) return;

            const nombre = tarjeta.querySelector("h3")?.textContent.trim() || "Producto";
            const precioTexto = tarjeta.querySelector(".precio")?.textContent.replace(/[^0-9.]/g, "") || "0";
            const precio = parseFloat(precioTexto) || 0;
            const imagen = tarjeta.querySelector("img")?.getAttribute("src") || "IMG/nopal.png";

            const btnFav = document.createElement("button");
            btnFav.type = "button";
            btnFav.className = "btn-fav-card";
            btnFav.dataset.nombre = nombre;
            btnFav.title = "Guardar en favoritos";

            const esFav = favoritos.some(item => item.nombre === nombre);
            btnFav.textContent = esFav ? "❤️" : "🤍";
            if (esFav) btnFav.classList.add("activo");

            btnFav.addEventListener("click", (e) => {
                e.preventDefault();
                e.stopPropagation();
                alternarFavorito({ nombre, precio, imagen });
            });

            tarjeta.style.position = "relative";
            tarjeta.appendChild(btnFav);
        });
    }

    function sincronizarBotonesCorazon() {
        document.querySelectorAll(".btn-fav-card").forEach(btn => {
            const nombre = btn.dataset.nombre;
            const esFav = favoritos.some(item => item.nombre === nombre);
            btn.textContent = esFav ? "❤️" : "🤍";
            btn.classList.toggle("activo", esFav);
        });
    }

    function actualizarContadorYPanel() {
        if (contadorFavoritos) {
            contadorFavoritos.textContent = favoritos.length;
        }
        if (!listaFavoritos) return;

        listaFavoritos.innerHTML = "";
        if (favoritos.length === 0) {
            listaFavoritos.innerHTML = `<p style="text-align:center;color:#777;margin-top:20px;">Aún no tienes productos favoritos.</p>`;
            return;
        }

        favoritos.forEach((item, index) => {
            const div = document.createElement("div");
            div.className = "item-favorito";
            div.innerHTML = `
                <img src="${item.imagen}" alt="${item.nombre}">
                <div style="flex:1;">
                    <strong>${item.nombre}</strong>
                    <div style="color:#13946E;font-weight:bold;">$${Number(item.precio).toFixed(2)}</div>
                </div>
                <button type="button" class="btn-quitar-fav" data-index="${index}" title="Quitar" style="background:#ffe5ec;border:1px solid #ff4d6d;color:#d90429;border-radius:6px;padding:4px 8px;cursor:pointer;">✕</button>
            `;
            listaFavoritos.appendChild(div);
        });

        listaFavoritos.querySelectorAll(".btn-quitar-fav").forEach(btn => {
            btn.addEventListener("click", () => {
                const idx = parseInt(btn.dataset.index, 10);
                favoritos.splice(idx, 1);
                guardarFavoritos();
            });
        });
    }

    function abrirPanelFavoritos() {
        if (panelFavoritos) panelFavoritos.classList.add("abierto");
        if (fondoFavoritos) fondoFavoritos.classList.add("activo");
    }

    function cerrarPanelFavoritos() {
        if (panelFavoritos) panelFavoritos.classList.remove("abierto");
        if (fondoFavoritos) fondoFavoritos.classList.remove("activo");
    }

    if (btnAbrirFavoritos) btnAbrirFavoritos.addEventListener("click", abrirPanelFavoritos);
    if (btnCerrarFavoritos) btnCerrarFavoritos.addEventListener("click", cerrarPanelFavoritos);
    if (fondoFavoritos) fondoFavoritos.addEventListener("click", cerrarPanelFavoritos);

    inyectarBotonesFavoritos();
    actualizarContadorYPanel();

    const contenedorProductos = document.querySelector(".productos");
    if (contenedorProductos) {
        const observador = new MutationObserver(() => {
            inyectarBotonesFavoritos();
        });
        observador.observe(contenedorProductos, { childList: true, subtree: true });
    }
});