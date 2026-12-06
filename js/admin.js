const perfilAdmin = JSON.parse(localStorage.getItem('perfilAdminAgro'));
const paginaActual = window.location.pathname;

const esPaginaAdmin = paginaActual.endsWith('Admin.html');
const esPaginaCrearPerfil = paginaActual.endsWith('crear-perfil-admin.html');

if (esPaginaAdmin && !perfilAdmin) {
  window.location.href = 'crear-perfil-admin.html';
}

if (esPaginaCrearPerfil && perfilAdmin) {
  window.location.href = 'Admin.html';
}

const formCrearPerfil = document.getElementById('form-crear-perfil-admin');

if (formCrearPerfil) {
  formCrearPerfil.addEventListener('submit', (e) => {
    e.preventDefault();

    const nuevoPerfil = {
      nombre: document.getElementById('admin-nombre').value.trim(),
      telefono: document.getElementById('admin-telefono').value.trim(),
      correo: document.getElementById('admin-correo').value.trim(),
      ubicacion: document.getElementById('admin-ubicacion').value.trim(),
      horario: document.getElementById('admin-horario').value.trim(),
      descripcion: document.getElementById('admin-descripcion').value.trim()
    };

    localStorage.setItem('perfilAdminAgro', JSON.stringify(nuevoPerfil));
    sincronizarConVendedores(nuevoPerfil);

    alert('¡Perfil de administrador creado correctamente!');
    window.location.href = 'Admin.html';
  });
}

const formEditarPerfil = document.getElementById('form-editar-perfil-admin');
const saludoAdmin = document.getElementById('saludo-admin');

const inputImagen = document.getElementById('edit-admin-imagen');
const previewImagen = document.getElementById('edit-admin-imagen-preview');
const btnQuitarImagen = document.getElementById('btn-quitar-imagen');
let imagenPerfil = '';

function mostrarVistaPrevia(src) {
  imagenPerfil = src || '';
  if (previewImagen) {
    previewImagen.src = imagenPerfil;
    previewImagen.classList.toggle('oculto', !imagenPerfil);
  }
  if (btnQuitarImagen) {
    btnQuitarImagen.classList.toggle('oculto', !imagenPerfil);
  }
}

function reducirImagen(archivo, lado = 300) {
  return new Promise((resolve, reject) => {
    const lector = new FileReader();
    lector.onerror = () => reject(new Error('No se pudo leer el archivo.'));
    lector.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('El archivo no es una imagen válida.'));
      img.onload = () => {
        const origen = Math.min(img.width, img.height);
        const sx = (img.width - origen) / 2;
        const sy = (img.height - origen) / 2;

        const canvas = document.createElement('canvas');
        canvas.width = lado;
        canvas.height = lado;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, lado, lado);
        ctx.drawImage(img, sx, sy, origen, origen, 0, 0, lado, lado);

        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.src = lector.result;
    };
    lector.readAsDataURL(archivo);
  });
}

if (inputImagen) {
  inputImagen.addEventListener('change', async () => {
    const archivo = inputImagen.files[0];
    if (!archivo) return;

    if (!archivo.type.startsWith('image/')) {
      alert('Selecciona un archivo de imagen (JPG, PNG, WEBP...).');
      inputImagen.value = '';
      return;
    }

    try {
      mostrarVistaPrevia(await reducirImagen(archivo));
    } catch (error) {
      alert(error.message);
      inputImagen.value = '';
    }
  });
}

if (btnQuitarImagen) {
  btnQuitarImagen.addEventListener('click', () => {
    mostrarVistaPrevia('');
    inputImagen.value = '';
  });
}


if (formEditarPerfil && perfilAdmin) {
  if (saludoAdmin) {
    saludoAdmin.innerHTML = `Bienvenido, <strong>${perfilAdmin.nombre}</strong> — Gestiona tu inventario y perfil.`;
  }

  document.getElementById('edit-admin-nombre').value = perfilAdmin.nombre;
  mostrarVistaPrevia(perfilAdmin.imagen);
  document.getElementById('edit-admin-telefono').value = perfilAdmin.telefono;
  document.getElementById('edit-admin-correo').value = perfilAdmin.correo;
  document.getElementById('edit-admin-ubicacion').value = perfilAdmin.ubicacion;
  document.getElementById('edit-admin-horario').value = perfilAdmin.horario;
  document.getElementById('edit-admin-descripcion').value = perfilAdmin.descripcion;

  formEditarPerfil.addEventListener('submit', (e) => {
    e.preventDefault();

    const perfilActualizado = {
      nombre: document.getElementById('edit-admin-nombre').value.trim(),
      imagen: imagenPerfil,
      telefono: document.getElementById('edit-admin-telefono').value.trim(),
      correo: document.getElementById('edit-admin-correo').value.trim(),
      ubicacion: document.getElementById('edit-admin-ubicacion').value.trim(),
      horario: document.getElementById('edit-admin-horario').value.trim(),
      descripcion: document.getElementById('edit-admin-descripcion').value.trim()
    };

    localStorage.setItem('perfilAdminAgro', JSON.stringify(perfilActualizado));
    sincronizarConVendedores(perfilActualizado);

    if (saludoAdmin) {
      saludoAdmin.innerHTML = `Bienvenido, <strong>${perfilActualizado.nombre}</strong> — Gestiona tu inventario y perfil.`;
    }

    alert('¡Los cambios de tu perfil se han guardado correctamente!');
  });
}

const btnReiniciarAdmin = document.getElementById('btn-cerrar-sesion-admin');
if (btnReiniciarAdmin) {
  btnReiniciarAdmin.addEventListener('click', () => {
    if (confirm('¿Quieres borrar el perfil actual para probar el formulario de registro de nuevo administrador?')) {
      localStorage.removeItem('perfilAdminAgro');
      window.location.href = 'crear-perfil-admin.html';
    }
  });
}

function sincronizarConVendedores(perfil) {
  const vendedoresGuardados = JSON.parse(localStorage.getItem('vendedoresAgro')) || {};
  const existente = vendedoresGuardados[perfil.nombre] || {};

  vendedoresGuardados[perfil.nombre] = {
    nombre: perfil.nombre,
    emoji: existente.emoji || "",
    imagen: perfil.imagen || "",
    descripcion: perfil.descripcion,
    ubicacion: perfil.ubicacion,
    telefono: perfil.telefono,
    correo: perfil.correo,
    horario: perfil.horario,
    ventas: existente.ventas || 0,
    calificacion: existente.calificacion || 5.0,
    reseñas: existente.reseñas || []
  };

  localStorage.setItem('vendedoresAgro', JSON.stringify(vendedoresGuardados));
}

const inputBuscar = document.getElementById('buscar-admin');
const filasTabla = document.querySelectorAll('#tabla-productos tbody tr');
const botonesEliminar = document.querySelectorAll('.eliminar');

if (inputBuscar) {
  inputBuscar.addEventListener('keyup', () => {
    const texto = inputBuscar.value.toLowerCase();
    filasTabla.forEach(fila => {
      const contenido = fila.textContent.toLowerCase();
      fila.style.display = contenido.includes(texto) ? '' : 'none';
    });
  });
}

botonesEliminar.forEach(btn => {
  btn.addEventListener('click', (e) => {
    if (confirm('¿Seguro que deseas eliminar este producto?')) {
      e.target.closest('tr').remove();
    }
  });
});