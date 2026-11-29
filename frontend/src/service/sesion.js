// SESION DEL EMPLEADO
//
// Al iniciar sesion, el backend devuelve los datos del empleado:
//   { id_empleado, usuario, nombre_completo, correo, id_cargo, cargo, ... }
// Se guardan en el localStorage del navegador para no perderlos al recargar la pagina.

const CLAVE = 'empleado'

// Guardar el empleado despues de iniciar sesion
export const guardarSesion = (empleado) => {
  localStorage.setItem(CLAVE, JSON.stringify(empleado))
}

// Obtener el empleado que inicio sesion (null si nadie ha iniciado sesion)
export const obtenerSesion = () => {
  const texto = localStorage.getItem(CLAVE)
  return texto ? JSON.parse(texto) : null
}

// Cerrar sesion: se borran los datos del empleado
export const cerrarSesion = () => {
  localStorage.removeItem(CLAVE)
}
