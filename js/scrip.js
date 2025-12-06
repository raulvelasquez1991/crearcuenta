
// Datos del usuario registrado
var correoUsuario = '';
var claveUsuario = '';
var nombreCompleto = '';
var numeroTelefono = '';
var cuentaExiste = false;
var fallosLogin = 0; // contador de fallos
var bloqueado = false; // bloqueo activo

// Funcion que muestra los mensajes
function mostrarAlerta(texto, tipoMensaje) {
	var elemento = document.getElementById('message');
	elemento.textContent = texto;

	// Estilo especial para el mensaje de bienvenida
	if (typeof texto === 'string' && texto.indexOf('Bienvenido al sistema') === 0) {
		elemento.style.background = '#0b3d91';
		elemento.style.color = '#ff8a00';
		elemento.style.border = '1px solid rgba(255,138,0,0.25)';
	} else if (tipoMensaje === 'error') {
		// Para errores usamos rojo
		elemento.style.background = '#ffe5e5';
		elemento.style.color = '#6b0000';
		elemento.style.border = '1px solid #f5c2c2';
	} else if (tipoMensaje === 'success') {
		// Para exito usamos verde
		elemento.style.background = '#e8ffe8';
		elemento.style.color = '#0b3d91';
		elemento.style.border = '1px solid #b7eeb7';
	} else {
		// Resetear estilos
		elemento.style.background = '';
		elemento.style.color = '';
		elemento.style.border = '';
	}
}

// Ocultar todos los formularios
function ocultarFormularios(){
	document.getElementById('registerForm').classList.add('hidden');
	document.getElementById('loginForm').classList.add('hidden');
	document.getElementById('recoverForm').classList.add('hidden');
}

function abrirRegistro(){ ocultarFormularios(); document.getElementById('registerForm').classList.remove('hidden'); }
function abrirLogin(){ ocultarFormularios(); document.getElementById('loginForm').classList.remove('hidden'); }
function abrirRecuperar(){ ocultarFormularios(); document.getElementById('recoverForm').classList.remove('hidden'); }

// Cambiar entre mostrar y ocultar password
function cambiarVisibilidadClave(idCheckbox, idInput){
	var checkbox = document.getElementById(idCheckbox);
	var campoInput = document.getElementById(idInput);
	checkbox.addEventListener('change', function(){
		campoInput.type = checkbox.checked ? 'text' : 'password';
	});
}
/*
- Expresiones regulares: las funciones validateEmail, validateMobile y validatePassword usan regex
para comprobar formatos. validatePassword ahora exige mínimo 8 caracteres, al menos una mayúscula,
una minúscula, un dígito y un símbolo (carácter no alfanumérico) para aumentar la seguridad.
*/
// Validaciones de formulario
// Chequea que el email tenga formato correcto
function validarEmail(email){
	var patron = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
	return patron.test(email);
}

function validarTelefono(telefono){
	var patron = /^\+?\d{7,15}$/;
	return patron.test(telefono);
}

// La contraseña debe cumplir: minimo 8 caracteres, una mayuscula,
// una minuscula, un numero y un simbolo especial
function validarPassword(password){
  var patron = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;
  return patron.test(password);
}

// Procesar el registro de usuario
function procesarRegistro(e){
	e.preventDefault();
	var nombre = document.getElementById('regName').value.trim();
	var email = document.getElementById('regEmail').value.trim();
	var movil = document.getElementById('regMobile').value.trim();
	var contrasena = document.getElementById('regPassword').value;

	if(!nombre || !email || !movil || !contrasena){ mostrarAlerta('Todos los campos son requeridos.', 'error'); return; }
	if(!validarEmail(email)){ mostrarAlerta('Email no válido.', 'error'); return; }
	if(!validarTelefono(movil)){ mostrarAlerta('Número móvil no válido.', 'error'); return; }
	if(!validarPassword(contrasena)){ mostrarAlerta('La contraseña debe tener mínimo 8 caracteres, incluir mayúscula, minúscula, número y símbolo.', 'error'); return; }

	// Guardar los datos
	nombreCompleto = nombre;
	correoUsuario = email;
	numeroTelefono = movil;
	claveUsuario = contrasena;
	cuentaExiste = true;
	fallosLogin = 0;
	bloqueado = false;

	ocultarFormularios();
	mostrarAlerta('Cuenta creada correctamente. Ahora puede iniciar sesión.', 'success');
}

// Validar inicio de sesion
function procesarLogin(e){
	e.preventDefault();
	var email = document.getElementById('loginEmail').value.trim();
	var contrasena = document.getElementById('loginPassword').value;

	if(!cuentaExiste){ mostrarAlerta('Primero crear cuenta.', 'error'); return; }
	if(bloqueado){
		mostrarAlerta('Cuenta bloqueada por intentos fallidos. Puede recuperar contraseña.', 'error');
		abrirRecuperar();
		return;
	}

	if(email !== correoUsuario){
		// Usuario no existe
		mostrarAlerta('Cuenta no registrada.', 'error');
		return;
	}

	if(contrasena === claveUsuario){
		// Login exitoso
		fallosLogin = 0;
		mostrarAlerta('Bienvenido al sistema ' + nombreCompleto, 'success');
		ocultarFormularios();
	} else {
		// Password incorrecto
		fallosLogin = fallosLogin + 1;
		if(fallosLogin >= 3){
			bloqueado = true;
			mostrarAlerta('Cuenta bloqueada por intentos fallidos. Recuperar contraseña.', 'error');
			abrirRecuperar();
		} else {
			mostrarAlerta('Usuario y contraseña incorrectos. Intentos: ' + fallosLogin, 'error');
		}
	}
}

// Actualizar contraseña olvidada
function actualizarPassword(e){
	e.preventDefault();
	if(!cuentaExiste){ mostrarAlerta('Primero crear cuenta.', 'error'); return; }

	var nuevaClave = document.getElementById('newPassword').value;
	var confirmacion = document.getElementById('confirmPassword').value;
	if(nuevaClave !== confirmacion){ mostrarAlerta('Las contraseñas no coinciden.', 'error'); return; }
	if(!validarPassword(nuevaClave)){ mostrarAlerta('La contraseña debe tener mínimo 8 caracteres, incluir mayúscula, minúscula, número y símbolo.', 'error'); return; }

	// Actualizar password y desbloquear cuenta
	claveUsuario = nuevaClave;
	bloqueado = false;
	fallosLogin = 0;
	ocultarFormularios();
	mostrarAlerta('Contraseña actualizada. Ahora puede iniciar sesion .', 'success');
}

// Eventos cuando carga la pagina
document.addEventListener('DOMContentLoaded', function(){
	document.getElementById('btnRegister').addEventListener('click', abrirRegistro);
	document.getElementById('btnLogin').addEventListener('click', abrirLogin);

	document.getElementById('registerForm').addEventListener('submit', procesarRegistro);
	document.getElementById('loginForm').addEventListener('submit', procesarLogin);
	document.getElementById('recoverForm').addEventListener('submit', actualizarPassword);

	// Configurar checkboxes para ver/ocultar passwords
	// este es el codigo que  sirve para mostrar la contraseña
	cambiarVisibilidadClave('regShow','regPassword');
	cambiarVisibilidadClave('loginShow','loginPassword');
	cambiarVisibilidadClave('recoverShow','newPassword');
	cambiarVisibilidadClave('recoverShow','confirmPassword');
});


