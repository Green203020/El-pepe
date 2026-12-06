
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
const clp = (n) => '$' + n.toLocaleString('es-CL');

function guardia(rol) {
  function autorizado() {
    try {
      if (sessionStorage.getItem('user') === rol && Number(localStorage.getItem('green:intentos:' + rol) || 0) < 3) return true;
      if (sessionStorage.getItem('user') === rol) sessionStorage.removeItem('user');
    } catch (e) {}
    document.body.hidden = true;
    location.replace('index.html');
    return false;
  }
  if (!autorizado()) return false;
  window.addEventListener('pageshow', autorizado);
  $('logout').addEventListener('click', () => {
    sessionStorage.removeItem('user');
    sessionStorage.removeItem('toast');
    document.body.hidden = true;
    location.replace('index.html');
  });
  return true;
}

function leer(clave, porDefecto) {
  try {
    const v = JSON.parse(localStorage.getItem(clave));
    if (Array.isArray(v)) return v;
  } catch (e) {}
  return porDefecto;
}

const CATALOGO_INICIAL = [
  [1, 'Spaghetti 400 g', 120, 1290], [2, 'Tallo de apio atado', 40, 990],
  [3, 'Tallo de perejil', 25, 590], [4, 'Tallo de brócoli', 18, 1490],
  [5, 'Arroz grado 1 kg', 300, 1590], [6, 'Leche entera 1 L', 210, 1190],
  [7, 'Palta Hass malla 1 kg', 64, 4990], [8, 'Pan de molde integral', 52, 2390],
  [9, 'Aceite de maravilla 900 ml', 88, 2790], [10, 'Tomates kg', 0, 1890],
  [11, 'Huevos Docena', 95, 3490], [12, 'Detergente líquido 3 L', 33, 6990],
].map(([id, nombre, cantidad, valor]) => ({
  id, nombre, cantidad, valor, estado: cantidad === 0 ? 'Deshabilitado' : 'Habilitado',
}));

function productosDisponibles() {
  return leer('productos', CATALOGO_INICIAL).filter((p) => p.cantidad > 0 && p.estado !== 'Deshabilitado');
}

const linea = (cantidad, id) => {
  const p = CATALOGO_INICIAL.find((x) => x.id === id);
  return { cantidad, productoId: id, nombre: p.nombre, valor: p.valor };
};
const sumar = (detalle) => detalle.reduce((s, l) => s + l.cantidad * l.valor, 0);

const PEDIDOS_INICIALES = [
  [1001, 'María José Fuentes', '18.234.567-3', '+56987654321', 'mj.fuentes@correo.cl', 'Los Aromos 123, Talca', [[3, 1], [2, 6], [1, 7]]],
  [1002, 'Rodrigo Pizarro Lagos', '15.876.432-9', '+56912345678', 'rpizarro@mail.cl', '1 Norte 456, Talca', [[4, 5], [4, 6], [2, 8], [4, 11]]],
  [1003, 'Daniela Contreras', '19.345.678-2', '+56955512345', 'dcontreras@gmail.com', '2 Sur 789, Talca', [[6, 2], [6, 3]]],
  [1004, 'Felipe Araya Montt', '17.654.321-K', '+56944433221', 'faraya@empresa.cl', 'Av. San Miguel 1010, Talca', [[2, 1], [2, 6], [3, 7]]],
  [1005, 'Constanza Valdés', '20.456.789-K', '+56933322110', 'cvaldes@correo.cl', 'Av. Matta 777, Santiago', [[1, 7], [3, 1], [2, 5]]],
].map(([id, nombre, run, telefono, correo, direccion, lineas]) => {
  const detalle = lineas.map(([c, p]) => linea(c, p));
  return { id, nombre, run, telefono, correo, direccion, detalle, total: sumar(detalle) };
});

const cargarPedidos = () => leer('pedidos', PEDIDOS_INICIALES);
function guardarPedidos(lista) {
  return guardarLista('pedidos', lista);
}

function guardarLista(clave, lista) {
  try { localStorage.setItem(clave, JSON.stringify(lista)); return true; }
  catch (e) { return false; }
}

function reservarId(clave, lista, base) {
  const key = 'green:ultimo:' + clave;
  const previo = Number(localStorage.getItem(key) || base);
  const ultimo = Math.max(base, Number.isSafeInteger(previo) ? previo : base, ...lista.map(p => p.id));
  const id = ultimo + 1;
  if (!Number.isSafeInteger(id)) throw new Error('Identificador fuera de rango');
  localStorage.setItem(key, String(id));
  return id;
}

function modal({ titulo, cuerpo = '', lista = [], si, no = 'Cancelar', peligro = true, accion }) {
  let d = $('modal');
  if (!d) {
    document.body.insertAdjacentHTML('beforeend',
      `<dialog id="modal" class="mdl">
         <h2 class="mdl-head" id="modal-titulo"></h2>
         <div class="mdl-body">
           <div id="modal-cuerpo"></div>
           <ul class="mdl-list" id="modal-lista"></ul>
           <div class="acts">
             <button type="button" id="modal-no"></button>
             <button type="button" id="modal-si"></button>
           </div>
         </div>
       </dialog>`);
    d = $('modal');
    $('modal-no').addEventListener('click', () => d.close());
  }
  d.classList.toggle('peligro', peligro);
  $('modal-titulo').textContent = titulo;
  $('modal-cuerpo').innerHTML = cuerpo;
  $('modal-lista').innerHTML = lista.map((t) => `<li>${esc(t)}</li>`).join('');
  $('modal-lista').hidden = !lista.length;
  $('modal-no').hidden = !no;
  $('modal-no').textContent = no || '';
  $('modal-si').textContent = si;
  $('modal-si').className = peligro ? 'btn-danger' : '';
  $('modal-si').onclick = () => { d.close(); if (accion) accion(); };
  if (!d.open) d.showModal();
}
let timerToast;
function toast(texto) {
  let el = $('toast');
  if (!el) {
    document.body.insertAdjacentHTML('beforeend', '<div id="toast" role="status"></div>');
    el = $('toast');
  }
  el.textContent = texto;
  el.classList.add('show');
  clearTimeout(timerToast);
  timerToast = setTimeout(() => el.classList.remove('show'), 2500);
}
function toastPendiente() {
  const t = sessionStorage.getItem('toast');
  if (t) { sessionStorage.removeItem('toast'); toast(t); }
}
