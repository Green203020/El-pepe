# Supermercado Green 

Aplicación del sistema de gestión de pedidos con HTML5, CSS3 y JavaScript

## Ejecución
1. Extraer el ZIP y abrir la carpeta que contiene `index.html` en Visual Studio Code.
2. Instalar Live Server y abrir `index.html` con Open with Live Server.
3. Mantener la misma dirección y puerto durante las pruebas.

## Cuentas de demostración
| Perfil | Usuario | Contraseña |
|---|---|---|
| Administrador | admin | Admin123 |
| Cliente | cliente | Cliente123 |

## Almacenamiento y bloqueo
Los productos, pedidos e intentos fallidos se guardan en localStorage; la sesión en sessionStorage. Tres contraseñas incorrectas consecutivas bloquean la cuenta existente incluso al recargar. Un ingreso correcto antes del bloqueo reinicia el contador. Para desbloquear una cuenta de prueba, abrir F12 > Console y ejecutar `localStorage.removeItem('green:intentos:cliente')` (o sustituir cliente por admin). No se borran los pedidos. Esta operación es solo para pruebas: no existe autenticación segura de servidor.

## Estructura
- index.html: login; admin.html y user.html: paneles por perfil.
- productos.html: inventario y formularios; pedidos.html y pedido-ingresado.html: gestión de pedidos.
- procesamiento.html: procesamiento en dos pasos.
- css/styles.css: estilos compartidos; js/: lógica de cada vista y utilidades comunes.

## Pruebas recomendadas
1. Usuario inexistente, contraseña incorrecta, bloqueo al tercer intento y rechazo posterior de contraseña correcta; desbloquear para continuar.
2. Cliente: crear pedido, calcular total, agregar y eliminar filas vacías sin perder datos y conservar una fila vacía; editar y eliminar un pedido de prueba.
3. Admin: comprobar menú Procesamiento de Pedido, tabla y formulario sin imagen; crear, editar y eliminar un producto de prueba.
4. Procesar un pedido y verificar restricciones de perfiles y cierre de sesión.

