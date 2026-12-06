if (guardia('admin')) {

let pedidos = [];
let selId = null;
let actual = null;
const seleccionado = () => pedidos.find((p) => p.id === selId);

function mostrarPaso(n) {
  $('vista-lista').hidden = n !== 1;
  $('vista-detalle').hidden = n !== 2;
  $('s1').className = n === 1 ? 'on' : 'done';
  $('s2').className = n === 2 ? 'on' : '';
  $('titulo').textContent = n === 1 ? 'Procesamiento de pedidos' : `Procesar pedido N° ${actual.id} · Paso 2 de 2`;
  $('sub').textContent = n === 1
    ? 'Paso 1 de 2 · Selecciona un pedido ingresado para procesarlo.'
    : 'Revisa el pedido en modo lectura, da el visto bueno y define el destino.';
}

function estadoHtml(p) {
  if (!p.estado) return '<span class="muted">Sin procesar</span>';
  return `<span class="badge${p.vb === 'Sí' ? '' : ' off'}">${esc(p.estado)}</span>`;
}

function renderLista() {
  pedidos = cargarPedidos();
  if (!seleccionado()) selId = null;

  $('tbody').innerHTML = pedidos.map((p) => {
    const marcado = p.id === selId;
    return `<tr class="${marcado ? 'sel' : ''}">
      <td><input type="checkbox" data-id="${p.id}" aria-label="Seleccionar pedido ${p.id}" ${marcado ? 'checked' : ''}></td>
      <td><strong>${p.id}</strong></td>
      <td>${esc(p.nombre)}</td>
      <td>${estadoHtml(p)}</td>
      <td class="num"><strong>${clp(p.total)}</strong></td>
    </tr>`;
  }).join('') || '<tr><td colspan="5" class="vacio">No hay pedidos ingresados.</td></tr>';

  $('sel-info').textContent = selId ? `Pedido ${selId} seleccionado.` : 'Debes seleccionar un pedido antes de procesar.';
  $('btn-procesar').disabled = !selId;
}

$('tbody').addEventListener('change', (e) => {
  if (!e.target.matches('input[type=checkbox]')) return;
  selId = e.target.checked ? Number(e.target.dataset.id) : null;
  renderLista();
});

function actualizarSelectores() {
  if (!$('vb').value) $('destino').value = '';
  $('destino').disabled = !$('vb').value;
  $('btn-aceptar').disabled = !($('vb').value && $('destino').value);
}
$('vb').addEventListener('change', actualizarSelectores);
$('destino').addEventListener('change', actualizarSelectores);

$('btn-procesar').addEventListener('click', () => {
  actual = seleccionado();
  if (!actual) return;
  ['nombre', 'run', 'telefono', 'correo', 'direccion'].forEach((c) => { $('d-' + c).value = actual[c]; });
  $('d-detalle').innerHTML = (actual.detalle || []).map((l) => `<tr>
      <td>${l.cantidad}</td>
      <td><div class="prod"><span class="thumb">${esc(l.nombre.charAt(0).toUpperCase())}</span>${esc(l.nombre)}</div></td>
      <td class="num">${clp(l.valor)}</td>
      <td class="num"><strong>${clp(l.cantidad * l.valor)}</strong></td>
    </tr>`).join('');
  $('d-total').textContent = clp(actual.total);
  $('vb').value = actual.vb || '';
  $('destino').value = actual.destino || '';
  actualizarSelectores();
  mostrarPaso(2);
});

$('btn-volver').addEventListener('click', () => {
  actual = null;
  mostrarPaso(1);
});

$('btn-aceptar').addEventListener('click', () => {
  if (!actual) return;
  const { id } = actual;
  const vb = $('vb').value, destino = $('destino').value;
  if (!['Sí', 'No', 'Pendiente'].includes(vb) || !['Bodega', 'Producción'].includes(destino)) return;
  const estado = `V.B. ${vb} · ${destino}`;

  const lista = cargarPedidos();
  const i = lista.findIndex((p) => p.id === id);
  if (i < 0 || JSON.stringify(lista[i]) !== JSON.stringify(actual)) {
    actual = null; selId = null; renderLista(); mostrarPaso(1);
    modal({ titulo: 'El pedido cambió', cuerpo: '<p>Selecciona nuevamente el pedido para revisar sus datos vigentes.</p>', si: 'Entendido', no: null });
    return;
  }
  lista[i] = { ...lista[i], vb, destino, estado };
  if (!guardarPedidos(lista)) {
    modal({
      titulo: 'No se pudo guardar',
      cuerpo: '<p>El navegador no permitió guardar el estado del pedido (localStorage). Abre el sitio desde un servidor local o GitHub Pages e inténtalo de nuevo.</p>',
      si: 'Entendido',
      no: null,
    });
    return;
  }
  actual = null;
  selId = null;
  renderLista();
  mostrarPaso(1);
  toast(`Pedido ${id} procesado: V.B. ${vb}, enviado a ${destino}.`);
});

renderLista();
mostrarPaso(1);
window.addEventListener('pageshow', (e) => { if (e.persisted && !actual) renderLista(); });

}
