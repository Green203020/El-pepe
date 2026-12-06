if (guardia('admin')) {
const KEY = 'productos';
function cargar() { return leer(KEY, CATALOGO_INICIAL).map(p => ({ ...p })); }
function guardar(lista) { return guardarLista(KEY, lista); }

let productos = cargar();
let selId = null;
let original = null;
let editId = null;
 
const estadoDe = (p) => (p.cantidad === 0 ? 'Deshabilitado' : p.estado);
const siguienteId = () => Math.max(...CATALOGO_INICIAL.map(p => p.id), Number(localStorage.getItem('green:ultimo:productos') || 0), ...productos.map(p => p.id), ...cargarPedidos().flatMap(p => p.detalle.map(l => l.productoId))) + 1;
const seleccionado = () => productos.find((p) => p.id === selId);
const mostrar = (vista) => {
  $('vista-lista').hidden = vista !== 'lista';
  $('vista-form').hidden = vista !== 'form';
};

function confirmar({ titulo, texto, si, peligro, accion }) {
  $('modal-titulo').textContent = titulo;
  $('modal-texto').textContent = texto;
  $('modal-si').textContent = si;
  $('modal-si').className = peligro ? 'btn-danger' : '';
  $('modal-si').onclick = () => { $('modal').close(); accion(); };
  $('modal').showModal();
}
$('modal-no').addEventListener('click', () => $('modal').close());


function renderTabla() {
  productos = cargar();
  if (!seleccionado()) selId = null;
  $('tbody').innerHTML = productos.map((p) => {
    const estado = estadoDe(p);
    const off = estado === 'Deshabilitado' ? ' off' : '';
    const marcado = p.id === selId;
    return `<tr class="${marcado ? 'sel' : ''}">
      <td><input type="checkbox" data-id="${p.id}" aria-label="Seleccionar ${esc(p.nombre)}" ${marcado ? 'checked' : ''}></td>
      <td><strong>${p.id}</strong></td>
      <td>${esc(p.nombre)}</td>
      <td class="num">${p.cantidad}</td>
      <td class="num">${clp(p.valor)}</td>
      <td><span class="badge${off}">${estado}</span></td>
    </tr>`;
  }).join('') || '<tr><td colspan="6" class="vacio">No hay productos registrados.</td></tr>';

  const sel = seleccionado();
  $('sel-info').textContent = sel ? `${sel.nombre} seleccionado.` : 'Selecciona un producto para editar o eliminar.';
  $('btn-editar').disabled = $('btn-eliminar').disabled = !sel;
}

$('tbody').addEventListener('change', (e) => {
  if (!e.target.matches('input[type=checkbox]')) return;
  selId = e.target.checked ? Number(e.target.dataset.id) : null;
  renderTabla();
});

function abrirForm(p) {
  productos = cargar();
  if (p && !productos.some(x => x.id === p.id)) { renderTabla(); return; }
  p = p ? productos.find(x => x.id === p.id) : null;
  original = p ? { ...p } : null;
  editId = p ? p.id : null;
  $('form-titulo').textContent = p ? `Editar producto N° ${p.id}` : 'Ingresar producto';
  $('form-sub').textContent = p ? 'Datos cargados del producto seleccionado.' : 'Completa los datos del nuevo producto.';
  $('f-id').value = p ? p.id : siguienteId();
  $('f-nombre').value = p ? p.nombre : '';
  $('f-cantidad').value = p ? p.cantidad : '';
  $('f-valor').value = p ? p.valor : '';
  $('f-valor').readOnly = !!p;
  $('f-valor-ayuda').textContent = p ? 'Bloqueado: producto usado en pedidos e históricos.' : '';
  $('f-estado').value = p ? estadoDe(p) : 'Habilitado';
  $('f-estado').disabled = !!p && p.cantidad === 0;
  $('f-error').textContent = '';
  mostrar('form');
}

$('f-cantidad').addEventListener('input', () => {
  const cero = $('f-cantidad').value !== '' && Number($('f-cantidad').value) === 0;
  $('f-estado').disabled = cero;
  if (cero) $('f-estado').value = 'Deshabilitado';
});

$('btn-ingresar').addEventListener('click', () => abrirForm(null));
$('btn-editar').addEventListener('click', () => abrirForm(seleccionado()));

$('btn-volver').addEventListener('click', () => confirmar({
  titulo: 'Volver al inventario',
  texto: 'Los cambios que no hayas guardado se perderán.',
  si: 'Sí, volver',
  accion: () => mostrar('lista'),
}));

$('btn-borrar').addEventListener('click', () => confirmar({
  titulo: 'Borrar campos',
  texto: 'Se limpiarán los campos editables del formulario.',
  si: 'Sí, borrar',
  accion: () => {
    $('f-nombre').value = $('f-cantidad').value = '';
    if (!$('f-valor').readOnly) $('f-valor').value = '';
    $('f-estado').value = 'Habilitado';
    $('f-estado').disabled = false;
    $('f-error').textContent = '';
  },
}));

$('form').addEventListener('submit', (e) => {
  e.preventDefault();
  const nombre = $('f-nombre').value.trim();
  const cant = $('f-cantidad').value.trim();
  const valor = $('f-valor').value.trim();

  productos = cargar();
  const normal = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase();
  const error =
    !nombre ? 'Ingresa el nombre del producto.' :
    nombre.length > 60 ? 'El nombre admite hasta 60 caracteres.' :
    productos.some(p => p.id !== editId && normal(p.nombre) === normal(nombre)) ? 'Ya existe un producto con ese nombre.' :
    !/^\d+$/.test(cant) || !Number.isSafeInteger(Number(cant)) ? 'La cantidad debe ser un entero mayor o igual a 0.' :
    !/^\d+$/.test(valor) || !Number.isSafeInteger(Number(valor)) || Number(valor) === 0 || Number(valor) > Math.floor(Number.MAX_SAFE_INTEGER / 100) ? 'El valor debe ser un entero mayor a 0.' : '';
  if (error) { $('f-error').textContent = error; return; }

  const cantidad = Number(cant);
  const datos = {
    nombre, cantidad, valor: original ? original.valor : Number(valor),
    estado: cantidad === 0 ? 'Deshabilitado' : $('f-estado').value,
  };

  const nuevo = editId === null;
  if (nuevo) {
    try { productos.push({ id: reservarId(KEY, productos, siguienteId() - 1), ...datos }); }
    catch (e) { $('f-error').textContent = 'No se pudo asignar el número de producto.'; return; }
  } else {
    const vigente = productos.find(p => p.id === editId);
    if (!vigente || JSON.stringify(vigente) !== JSON.stringify(original)) {
      $('f-error').textContent = 'El producto cambió. Vuelve al inventario y ábrelo nuevamente.'; return;
    }
    Object.assign(vigente, datos);
  }
  if (!guardar(productos)) { $('f-error').textContent = 'No se pudieron guardar los cambios.'; return; }
  toast(nuevo ? 'Producto creado correctamente.' : 'Producto guardado correctamente.');
  renderTabla();
  mostrar('lista');
});

$('btn-eliminar').addEventListener('click', () => {
  const p = seleccionado();
  if (!p) return;
  confirmar({
    titulo: 'Eliminar producto',
    texto: `¿Seguro que quieres eliminar "${p.nombre}" (N° ${p.id})? Esta acción no se puede deshacer.`,
    si: 'Sí, eliminar',
    peligro: true,
    accion: () => {
      const vigente = cargar();
      if (!vigente.some(x => x.id === p.id)) { renderTabla(); toast('El producto ya no existe.'); return; }
      if (!guardar(vigente.filter(x => x.id !== p.id))) { toast('No se pudo eliminar el producto.'); return; }
      selId = null;
      renderTabla();
      toast('Producto eliminado correctamente.');
    },
  });
});

renderTabla();

window.addEventListener('pageshow', e => { if (e.persisted && !$('vista-lista').hidden) renderTabla(); });

}
