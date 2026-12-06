const btnVerTodos = document.getElementById('btn-ver-todos');
const productosExtra = document.querySelectorAll('.producto-extra');
let mostrandoTodos = false;

if (btnVerTodos) {
  btnVerTodos.addEventListener('click', (e) => {
    e.preventDefault();
    mostrandoTodos = !mostrandoTodos;

    productosExtra.forEach(producto => {
      producto.style.display = mostrandoTodos ? 'block' : 'none';
    });

    btnVerTodos.textContent = mostrandoTodos ? 'Ver menos productos' : 'Ver todos los productos';
  });
}