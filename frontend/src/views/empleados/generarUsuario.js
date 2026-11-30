// GENERAR EL NOMBRE DE USUARIO DE UN EMPLEADO
//
// Regla: inicial del primer nombre + primer apellido, en minusculas y sin tildes.
//   Juan Pérez      -> jperez
//   María Fernández -> mfernandez
//
// Si el usuario ya existe, se le agrega un numero:
//   jperez (ya existe) -> jperez2 -> jperez3 ...

// Cambia las letras con tilde por la letra sin tilde (y la ñ por n)

const quitarTildes = (texto) =>
  texto
    .replaceAll('á', 'a')
    .replaceAll('é', 'e')
    .replaceAll('í', 'i')
    .replaceAll('ó', 'o')
    .replaceAll('ú', 'u')
    .replaceAll('ü', 'u')
    .replaceAll('ñ', 'n')

// Deja el texto en minusculas, sin tildes y solo con letras (quita espacios, guiones, etc.)
// /[^a-z]/g significa "todo lo que NO sea una letra de la a a la z" y se cambia por ''

const limpiar = (texto) => quitarTildes(texto.trim().toLowerCase()).replace(/[^a-z]/g, '')

// primerNombre, primerApellido: lo que se escribe en el formulario
// usuariosExistentes: lista de usuarios que ya estan en la base, ej. ['rzelaya', 'trapalo']

const generarUsuario = (primerNombre, primerApellido, usuariosExistentes) => {
  const inicial = limpiar(primerNombre).charAt(0)
  const apellido = limpiar(primerApellido)

  // Mientras falte el nombre o el apellido no se puede generar
  if (!inicial || !apellido) {
    return ''
  }

  const base = inicial + apellido

  // Si ya existe, se prueba con base2, base3, ... hasta encontrar uno libre
  let usuario = base
  let numero = 2

  while (usuariosExistentes.includes(usuario)) {
    usuario = base + numero
    numero = numero + 1
  }

  return usuario
}

export default generarUsuario
