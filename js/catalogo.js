document.addEventListener("DOMContentLoaded", () => {
    const contenedorProductos = document.querySelector(".productos");
    const inputBuscador = document.querySelector(".buscador input");
    const btnVerTodos = document.getElementById("btn-ver-todos");
    const tituloSeccion = document.querySelector(".titulo-productos h2");

    let listaProductos = [];
    let mostrandoTodos = false;
    const LIMITE_INICIAL = 4;

    function obtenerImagenRespaldo(nombre = "") {
        const n = nombre.toLowerCase();
        if (n.includes("tomate") || n.includes("jitomate")) {
            return "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=500&q=80";
        }
        if (n.includes("lechuga")) {
            return "https://images.unsplash.com/photo-1622206151226-18ca2c9ab4a1?auto=format&fit=crop&w=500&q=80";
        }
        if (n.includes("nopal")) {
            return "https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=500&q=80";
        }
        if (n.includes("pepino")) {
            return "https://images.unsplash.com/photo-1449300079323-02e209d9d3a6?auto=format&fit=crop&w=500&q=80";
        }
        if (n.includes("chile") || n.includes("jalape") || n.includes("serrano")) {
            return "https://images.unsplash.com/photo-1588252303782-cb80119abd6d?auto=format&fit=crop&w=500&q=80";
        }
        if (n.includes("cebolla")) {
            return "https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?auto=format&fit=crop&w=500&q=80";
        }
        if (n.includes("zanahoria")) {
            return "https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?auto=format&fit=crop&w=500&q=80";
        }
        if (n.includes("cilantro") || n.includes("hierba") || n.includes("espinaca")) {
            return "https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&w=500&q=80";
        }
        if (n.includes("calabaza") || n.includes("calabacita")) {
            return "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=500&q=80";
        }
        if (n.includes("miel")) {
            return "https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&w=500&q=80";
        }
        if (n.includes("huevo")) {
            return "https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?auto=format&fit=crop&w=500&q=80";
        }
        if (n.includes("queso")) {
            return "https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?auto=format&fit=crop&w=500&q=80";
        }
        return "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=500&q=80";
    }

    async function cargarProductos() {
        try {
            const respuesta = await fetch("PHP/obtener_productos.php");
            listaProductos = await respuesta.json();
            renderizarProductos(listaProductos);
        } catch (error) {
            console.error("Error al cargar productos:", error);
        }
    }

    function generarEstrellas(calificacion) {
        const num = Math.round(parseFloat(calificacion) || 5);
        return "★".repeat(Math.min(5, Math.max(1, num)));
    }

    function renderizarProductos(productos) {
        if (!contenedorProductos) return;
        contenedorProductos.innerHTML = "";

        const listaMostrar = mostrandoTodos ? productos : productos.slice(0, LIMITE_INICIAL);

        listaMostrar.forEach(prod => {
            const rutaImg = (prod.imagen_url && prod.imagen_url !== "IMG/default.png")
                ? prod.imagen_url
                : obtenerImagenRespaldo(prod.nombre);
            const respaldo = obtenerImagenRespaldo(prod.nombre);
            const precioNum = parseFloat(prod.precio || 0).toFixed(2);
            const vendedorNombre = prod.vendedor || "Huerta Escolar";

            const card = document.createElement("div");
            card.className = "producto";
            card.dataset.id = prod.id;
            card.dataset.nombre = prod.nombre;
            card.dataset.precio = precioNum;
            card.dataset.vendedor = vendedorNombre;
            card.dataset.imagen = rutaImg;

            card.innerHTML = `
                <img src="${rutaImg}" alt="${prod.nombre}" onerror="this.onerror=null; this.src='${respaldo}';" style="width:100%; height:180px; object-fit:cover; border-radius:8px;">
                <h3>${prod.nombre} (${prod.unidad || "kg"})</h3>
                <p class="vendedor-tag" style="font-size:13px; color:#555; margin:4px 0;">Vendedor: <strong>${vendedorNombre}</strong></p>
                <p class="estrellas">${generarEstrellas(prod.calificacion)}</p>
                <p class="precio">$${precioNum}</p>
                <p class="stock-tag" style="font-size:13px; color:#555; margin:0 0 10px 0;">Disponibles: <strong>${prod.stock ?? 0} ${prod.unidad || "kg"}</strong></p>
                <button class="btn-carrito">🛒 Añadir al carrito</button>
                <a class="btn-perfil-vendedor" href="vendedor.html?vendedor=${encodeURIComponent(vendedorNombre)}" style="display:block; width:100%; box-sizing:border-box; margin-top:8px; padding:8px; text-align:center; background:#eaf6f1; color:#13946E; border:1px solid #cce7dc; border-radius:4px; text-decoration:none; font-size:14px; font-weight:600;">Ver perfil del vendedor</a>
            `;

            contenedorProductos.appendChild(card);
        });
    }

    if (inputBuscador) {
        inputBuscador.addEventListener("input", () => {
            const texto = inputBuscador.value.toLowerCase().trim();
            const filtrados = listaProductos.filter(p =>
                (p.nombre || "").toLowerCase().includes(texto) ||
                (p.vendedor || "").toLowerCase().includes(texto)
            );
            renderizarProductos(filtrados);
        });
    }

    if (btnVerTodos) {
        btnVerTodos.addEventListener("click", (e) => {
            e.preventDefault();
            mostrandoTodos = !mostrandoTodos;
            btnVerTodos.textContent = mostrandoTodos ? "Ver menos productos" : "Ver todos los productos";
            if (tituloSeccion) {
                tituloSeccion.textContent = mostrandoTodos ? "Todos los productos" : "Productos del día";
            }
            renderizarProductos(listaProductos);
        });
    }

    cargarProductos();
});