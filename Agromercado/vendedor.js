document.addEventListener("DOMContentLoaded", async () => {
    const params = new URLSearchParams(window.location.search);
    let nombreVendedor = (params.get("vendedor") || "").trim();

    const contenedorInfo = document.querySelector(".info-vendedor") || document.querySelector("#contenido > div:first-child");
    const listaResenasEl = document.querySelector(".lista-resenas") || document.getElementById("lista-resenas");
    const formResena = document.querySelector("form");

    function obtenerImagenProducto(p) {
        if (p.imagen && p.imagen.trim() !== "") return p.imagen;
        const n = (p.nombre || "").toLowerCase();
        if (n.includes("tomate") || n.includes("jitomate")) {
            return "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=400&q=80";
        }
        if (n.includes("lechuga")) {
            return "https://images.unsplash.com/photo-1622206151226-18ca2c9ab4a1?w=400&q=80";
        }
        if (n.includes("cereza")) {
            return "https://images.unsplash.com/photo-1528821128474-27f963b062bf?w=400&q=80";
        }
        return "IMG/LOGO-CBTA-COLOR.png";
    }

    async function cargarPerfilVendedor() {
        try {
            const url = `PHP/obtener_vendedor.php?vendedor=${encodeURIComponent(nombreVendedor)}&_t=${Date.now()}`;
            const resp = await fetch(url);
            const texto = await resp.text();
            let data;
            try {
                data = JSON.parse(texto);
            } catch (_) {
                if (contenedorInfo) {
                    contenedorInfo.innerHTML = `<p class="mensaje-error-vendedor">Error en PHP/obtener_vendedor.php: ${texto}</p>`;
                }
                return;
            }

            if (!data.exito || !data.vendedor) {
                if (contenedorInfo) {
                    contenedorInfo.innerHTML = `<p class="mensaje-error-vendedor">${data.mensaje || "No se encontró información de este vendedor."}</p>`;
                }
                return;
            }

            const v = data.vendedor;
            nombreVendedor = v.nombre;

            const estrellasMostrar = v.estrellas || "★★★★★";
            const totalRes = parseInt(v.total_resenas, 10) || 0;
            const conteoTexto = totalRes === 1 ? "1 reseña" : `${totalRes} reseñas`;

            const productosHTML = (!v.productos || v.productos.length === 0)
                ? `<p class="perfil-sin-productos">Este productor aún no tiene productos publicados.</p>`
                : `<div class="perfil-productos-grid">
                    ${v.productos.map(p => `
                        <div class="perfil-producto-card">
                            <img src="${obtenerImagenProducto(p)}" alt="${p.nombre}">
                            <h4>${p.nombre} (${p.unidad})</h4>
                            <span class="perfil-producto-precio">$${parseFloat(p.precio).toFixed(2)}</span>
                            <span class="perfil-producto-stock">Disponibles: ${p.stock} ${p.unidad}</span>
                        </div>
                    `).join("")}
                </div>`;

            if (contenedorInfo) {
                contenedorInfo.innerHTML = `
                    <div class="perfil-banner">
                        <div class="perfil-avatar">🌱</div>
                        <div class="perfil-titulo-grupo">
                            <span class="perfil-badge">✓ Productor Verificado · CBTA 197</span>
                            <h2>${v.nombre}</h2>
                            <p>${v.descripcion}</p>
                        </div>
                        <div class="perfil-rating-pill">
                            <span class="num">${v.calificacion}</span>
                            <span class="stars">${estrellasMostrar}</span>
                            <small class="rating-count">${conteoTexto}</small>
                        </div>
                    </div>

                    <div class="perfil-datos-grid">
                        <div class="perfil-dato-item">
                            <div class="perfil-dato-icono">📍</div>
                            <div class="perfil-dato-texto">
                                <small>Ubicación</small>
                                <span>${v.ubicacion}</span>
                            </div>
                        </div>
                        <div class="perfil-dato-item">
                            <div class="perfil-dato-icono">📞</div>
                            <div class="perfil-dato-texto">
                                <small>Teléfono</small>
                                <span>${v.telefono}</span>
                            </div>
                        </div>
                        <div class="perfil-dato-item">
                            <div class="perfil-dato-icono">✉️</div>
                            <div class="perfil-dato-texto">
                                <small>Correo</small>
                                <span>${v.correo}</span>
                            </div>
                        </div>
                        <div class="perfil-dato-item">
                            <div class="perfil-dato-icono">🕒</div>
                            <div class="perfil-dato-texto">
                                <small>Horario de atención</small>
                                <span>${v.horario}</span>
                            </div>
                        </div>
                    </div>

                    <div class="perfil-productos-seccion">
                        <h3>🛒 Productos disponibles de ${v.nombre}</h3>
                        ${productosHTML}
                    </div>
                `;
            }

            if (listaResenasEl) {
                if (!v.reseñas || v.reseñas.length === 0) {
                    listaResenasEl.innerHTML = `<p class="resena-vacia">Aún no hay reseñas para este vendedor. ¡Sé el primero en opinar!</p>`;
                } else {
                    listaResenasEl.innerHTML = v.reseñas.map(r => `
                        <div class="resena-tarjeta-item">
                            <div class="resena-cabecera">
                                <strong class="resena-usuario">👤 ${r.usuario}</strong>
                                <span class="resena-estrellas">${r.estrellas}</span>
                            </div>
                            <p class="resena-comentario">${r.texto}</p>
                        </div>
                    `).join("");
                }
            }
        } catch (err) {
            console.error("Error al cargar vendedor:", err);
        }
    }

    if (formResena) {
        formResena.addEventListener("submit", async (e) => {
            e.preventDefault();

            const inputNombre = formResena.querySelector("input[type='text']");
            const selectCalif = formResena.querySelector("select");
            const textareaCom = formResena.querySelector("textarea");
            const btnEnviar   = formResena.querySelector("button[type='submit']");

            const usuario = inputNombre ? inputNombre.value.trim() : "";
            const comentario = textareaCom ? textareaCom.value.trim() : "";
            let calificacion = 5;
            if (selectCalif) {
                const match = selectCalif.value.match(/[1-5]/);
                calificacion = match ? parseInt(match[0], 10) : 5;
            }

            if (!usuario || !comentario) {
                alert("Escribe tu nombre y tu comentario.");
                return;
            }

            if (btnEnviar) {
                btnEnviar.disabled = true;
                btnEnviar.textContent = "Enviando...";
            }

            try {
                const resp = await fetch("PHP/guardar_resena.php", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        vendedor: nombreVendedor,
                        usuario,
                        calificacion,
                        comentario
                    })
                });

                const texto = await resp.text();
                let resultado;
                try {
                    resultado = JSON.parse(texto);
                } catch (_) {
                    alert("Error PHP al guardar reseña:\n" + texto);
                    return;
                }

                if (!resultado.exito) {
                    alert("No se pudo guardar: " + resultado.mensaje);
                } else {
                    alert("¡Reseña publicada con éxito!");
                    formResena.reset();
                    await cargarPerfilVendedor();
                }
            } catch (err) {
                alert("Error de conexión: " + err.message);
            } finally {
                if (btnEnviar) {
                    btnEnviar.disabled = false;
                    btnEnviar.textContent = "Enviar calificación";
                }
            }
        });
    }

    await cargarPerfilVendedor();
});