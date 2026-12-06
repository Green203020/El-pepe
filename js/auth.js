const USERS = { admin: 'Admin123', cliente: 'Cliente123' };

const form = document.getElementById('login');
const userInput = document.getElementById('user');
const passInput = document.getElementById('pass');
const msg = document.getElementById('msg');
const clave = (user) => 'green:intentos:' + user;
function bloqueado() {
  show('Cuenta bloqueada.', false);
  modal({ titulo: 'Cuenta bloqueada', cuerpo: '<p>La cuenta se bloqueó tras tres intentos fallidos.</p>', si: 'Entendido', no: null });
}
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const user = userInput.value.trim();
  const pass = passInput.value;
  if (!user || !pass) return show('Completa usuario y contraseña.', false);
  if (!Object.hasOwn(USERS, user)) return show('El usuario no existe en la base de datos.', false);
  try {
    const intentos = Number(localStorage.getItem(clave(user)) || 0);
    if (intentos >= 3) return bloqueado();
    if (USERS[user] === pass) {
      localStorage.removeItem(clave(user));
      sessionStorage.setItem('user', user);
      location.replace(user === 'admin' ? 'admin.html' : 'user.html');
      return;
    }
    localStorage.setItem(clave(user), String(intentos + 1));
    if (intentos + 1 >= 3) return bloqueado();
    show(`Contraseña incorrecta. Intentos restantes: ${2 - intentos}.`, false);
  } catch (error) {
    show('No se pudo acceder al almacenamiento del navegador.', false);
  }
});
function show(text, ok) {
  msg.textContent = text;
  msg.className = ok ? 'ok' : 'error';
  userInput.classList.toggle('error', !ok);
  passInput.classList.toggle('error', !ok);
}
