// CARRITO DE LA LANDING (se guarda en el localStorage del navegador)

const CLAVE = 'carrito'
const CLAVE_GRUPO = 'grupo'

export const obtenerCarrito = () => {
  const carrito = JSON.parse(localStorage.getItem(CLAVE) || '[]')
  return Array.isArray(carrito) ? carrito : []
}

export const agregarAlCarrito = (habitacion) => {
  localStorage.setItem(CLAVE, JSON.stringify([...obtenerCarrito(), habitacion]))
}

export const quitarDelCarrito = (id) => {
  const carrito = obtenerCarrito().filter((h) => h.id !== id)
  localStorage.setItem(CLAVE, JSON.stringify(carrito))
  if (carrito.length === 0) quitarGrupo()
}

export const vaciarCarrito = () => {
  localStorage.removeItem(CLAVE)
  localStorage.removeItem(CLAVE_SERVICIOS)
  localStorage.removeItem(CLAVE_GRUPO)
}

// SERVICIOS DEL CARRITO (se agregan a la reservacion al confirmarla)

const CLAVE_SERVICIOS = 'carrito-servicios'

export const obtenerServiciosCarrito = () => {
  const servicios = JSON.parse(localStorage.getItem(CLAVE_SERVICIOS) || '[]')
  return Array.isArray(servicios) ? servicios : []
}

const guardarServicios = (servicios) => {
  localStorage.setItem(CLAVE_SERVICIOS, JSON.stringify(servicios))
}

export const agregarServicioCarrito = (servicio) => {
  const servicios = obtenerServiciosCarrito()
  const existente = servicios.find((s) => s.id === servicio.id)

  guardarServicios(
    existente
      ? servicios.map((s) => (s.id === servicio.id ? { ...s, cantidad: s.cantidad + 1 } : s))
      : [...servicios, { ...servicio, cantidad: 1 }],
  )
}

export const cambiarCantidadServicio = (id, cantidad) => {
  guardarServicios(obtenerServiciosCarrito().map((s) => (s.id === id ? { ...s, cantidad } : s)))
}

export const quitarServicioCarrito = (id) => {
  guardarServicios(obtenerServiciosCarrito().filter((s) => s.id !== id))
}

// GRUPO QUE VIAJA (fechas y cantidad de personas del formulario de reservar)

export const obtenerGrupo = () => JSON.parse(localStorage.getItem(CLAVE_GRUPO) || 'null')

export const guardarGrupo = (grupo) => {
  localStorage.setItem(CLAVE_GRUPO, JSON.stringify(grupo))
}

export const quitarGrupo = () => {
  localStorage.removeItem(CLAVE_GRUPO)
}

export const personasEnCarrito = () => obtenerCarrito().reduce((suma, h) => suma + h.huespedes, 0)

// PRECIO POR NOCHE SEGUN TEMPORADA (mismo calculo que el backend al facturar)
// Cada noche dentro de una temporada alta activa se cobra con la tarifa alta; se devuelve el promedio

export const precioPorNoche = (tipo, llegada, salida, temporadas = []) => {
  const noches = []
  const fecha = new Date(`${llegada}T00:00:00Z`)

  while (llegada && salida && fecha < new Date(`${salida}T00:00:00Z`)) {
    noches.push(fecha.toISOString().slice(0, 10))
    fecha.setUTCDate(fecha.getUTCDate() + 1)
  }

  if (noches.length === 0) return Number(tipo.Tarifa_Base)

  const total = noches.reduce((suma, noche) => {
    const enTemporada = temporadas.some(
      (t) =>
        Number(t.Estado) === 1 &&
        noche >= String(t.Fecha_Inicio).slice(0, 10) &&
        noche <= String(t.Fecha_Fin).slice(0, 10),
    )
    return suma + Number(enTemporada ? tipo.Tarifa_Temporada_Alta : tipo.Tarifa_Base)
  }, 0)

  return total / noches.length
}

// IMPUESTOS DEL ALOJAMIENTO (mismos porcentajes que usa el backend al facturar)

export const ISV = 15
export const TURISMO = 4

export const calcularTotales = (habitaciones, servicios = []) => {
  const alojamiento = habitaciones.reduce((suma, h) => suma + h.precioNoche * h.noches, 0)
  const totalServicios = servicios.reduce((suma, s) => suma + s.precio * s.cantidad, 0)
  const isv = Math.round((alojamiento + totalServicios) * ISV) / 100
  const turismo = Math.round(alojamiento * TURISMO) / 100

  return {
    alojamiento,
    servicios: totalServicios,
    isv,
    turismo,
    total: alojamiento + totalServicios + isv + turismo,
  }
}
