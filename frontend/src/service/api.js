const API = 'http://localhost:3000/api'

const peticionGet = async (ruta) => {
  const resultado = await fetch(`${API}${ruta}`)
  return resultado.json()
}

const peticionPost = async (ruta, datos) => {
  const formatoPeticion = {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(datos),
  }
  const resultado = await fetch(`${API}${ruta}`, formatoPeticion)
  return resultado.json()
}

const peticionPut = async (ruta, datos) => {
  const formatoPeticion = {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(datos),
  }
  const resultado = await fetch(`${API}${ruta}`, formatoPeticion)
  return resultado.json()
}

const peticionPatch = async (ruta, datos) => {
  const formatoPeticion = {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(datos),
  }
  const resultado = await fetch(`${API}${ruta}`, formatoPeticion)
  return resultado.json()
}

const peticionDelete = async (ruta) => {
  const resultado = await fetch(`${API}${ruta}`, { method: 'DELETE' })
  return resultado.json()
}

/* Habitaciones */
export const getHabitaciones = () => peticionGet('/habitaciones')
export const getHabitacion = (id) => peticionGet(`/habitaciones/${id}`)
export const postHabitacion = (peticion) => peticionPost('/habitaciones', peticion)
export const putHabitacion = (id, peticion) => peticionPut(`/habitaciones/${id}`, peticion)
export const deleteHabitacion = (id) => peticionDelete(`/habitaciones/${id}`)

/* Rack de habitaciones (vista v_estado_habitaciones) */

export const getHabitacionesEstado = () => peticionGet('/habitaciones/estado')
export const patchEstadoHabitacion = (id, peticion) =>
  peticionPatch(`/habitaciones/${id}/estado`, peticion)

/* Paises */

export const getPaises = () => peticionGet('/paises')
export const getTodosPaises = () => peticionGet('/paises?todos=1')
export const getPais = (id) => peticionGet(`/paises/${id}`)
export const postPais = (peticion) => peticionPost('/paises', peticion)
export const putPais = (id, peticion) => peticionPut(`/paises/${id}`, peticion)
export const deletePais = (id) => peticionDelete(`/paises/${id}`)

/* Clientes */

export const getClientes = () => peticionGet('/clientes')
export const getCliente = (id) => peticionGet(`/clientes/${id}`)
export const postClientes = (peticion) => peticionPost('/clientes', peticion)
export const putCliente = (id, peticion) => peticionPut(`/clientes/${id}`, peticion)
export const deleteCliente = (id) => peticionDelete(`/clientes/${id}`)

/* Empleados */

export const getEmpleados = () => peticionGet('/empleados')
export const getEmpleado = (id) => peticionGet(`/empleados/${id}`)
export const postEmpleados = (peticion) => peticionPost('/empleados', peticion)
export const putEmpleado = (id, peticion) => peticionPut(`/empleados/${id}`, peticion)
export const deleteEmpleado = (id) => peticionDelete(`/empleados/${id}`)
export const getUsuariosEmpleado = () => peticionGet('/auth/empleados')

/* Cargos */

export const getCargos = () => peticionGet('/cargos')
export const getCargo = (id) => peticionGet(`/cargos/${id}`)
export const postCargos = (peticion) => peticionPost('/cargos', peticion)
export const putCargo = (id, peticion) => peticionPut(`/cargos/${id}`, peticion)
export const deleteCargo = (id) => peticionDelete(`/cargos/${id}`)

/* Usuarios */

export const postUsuarioEmpleado = (peticion) => peticionPost('/auth/empleados/registro', peticion)

/* TipoHabitacion */

export const getTiposHabitacion = () => peticionGet('/tiposhabitaciones')
export const getTipoHabitacion = (id) => peticionGet(`/tiposhabitaciones/${id}`)
export const putTipoHabitacion = (id, peticion) => peticionPut(`/tiposhabitaciones/${id}`, peticion)
export const deleteTipoHabitacion = (id) => peticionDelete(`/tiposhabitaciones/${id}`)
export const postTipoHabitacion = (peticion) => peticionPost('/tiposhabitaciones', peticion)

/* Pisos */

export const getPisos = () => peticionGet('/pisos')
export const getEstadosHabitacion = () => peticionGet('/estadoshabitacion')
export const getPiso = (id) => peticionGet(`/pisos/${id}`)
export const postPiso = (peticion) => peticionPost('/pisos', peticion)
export const putPiso = (id, peticion) => peticionPut(`/pisos/${id}`, peticion)
export const deletePiso = (id) => peticionDelete(`/pisos/${id}`)

/* EstadoHabitacion */

export const getEstadoHabitacion = (id) => peticionGet(`/estadoshabitacion/${id}`)
export const postEstadoHabitacion = (peticion) => peticionPost('/estadoshabitacion', peticion)
export const putEstadoHabitacion = (id, peticion) =>
  peticionPut(`/estadoshabitacion/${id}`, peticion)
export const deleteEstadoHabitacion = (id) => peticionDelete(`/estadoshabitacion/${id}`)

/* Comodidades */

export const getComodidades = () => peticionGet('/comodidades')
export const getComodidad = (id) => peticionGet(`/comodidades/${id}`)
export const postComodidad = (peticion) => peticionPost('/comodidades', peticion)
export const putComodidad = (id, peticion) => peticionPut(`/comodidades/${id}`, peticion)
export const deleteComodidad = (id) => peticionDelete(`/comodidades/${id}`)
export const getComodidadesPorTipo = (idTipo) => peticionGet(`/tipohabitacioncomodidades/${idTipo}`)
export const postComodidadTipo = (peticion) => peticionPost('/tipohabitacioncomodidades', peticion)
export const deleteComodidadTipo = (id) => peticionDelete(`/tipohabitacioncomodidades/${id}`)

/* Dashboard gerencial */

export const getOcupacionMensual = (anio, mes) =>
  peticionGet(`/dashboard/ocupacion?anio=${anio}&mes=${mes}`)
export const getIngresosMensuales = () => peticionGet('/dashboard/ingresos')

/* Reservaciones */

export const getReservaciones = () => peticionGet('/reservaciones')
export const getReservacionesHuesped = (idHuesped) =>
  peticionGet(`/reservaciones?idHuesped=${idHuesped}`)
export const getHabitacionesLibres = (entrada, salida, capacidad) =>
  peticionGet(
    `/reservaciones/disponibles?Fecha_Entrada_Esperada=${entrada}&Fecha_Salida_Esperada=${salida}&Capacidad_Maxima=${capacidad}`,
  )
export const postReservacion = (peticion) => peticionPost('/reservaciones', peticion)
export const patchCancelarReservacion = (id) => peticionPatch(`/reservaciones/${id}/cancelar`)

/* Estancias (check-in y check-out) */

export const getEstancias = () => peticionGet('/estancias')
export const getEstanciasActivas = () => peticionGet('/estancias?activas=1')
export const postCheckIn = (peticion) => peticionPost('/estancias/checkin', peticion)

/* Acompanantes */

export const postAcompanante = (peticion) => peticionPost('/acompanantes', peticion)

/* Consumos a la habitacion */

export const getConsumosEstancia = (idEstancia) => peticionGet(`/consumos/estancia/${idEstancia}`)
export const postConsumo = (peticion) => peticionPost('/consumos', peticion)
export const deleteConsumo = (id) => peticionDelete(`/consumos/${id}`)

/* Categorias de servicios */

export const getCategoriasServicios = () => peticionGet('/categoriasservicios')
export const getCategoriaServicio = (id) => peticionGet(`/categoriasservicios/${id}`)
export const postCategoriaServicio = (peticion) => peticionPost('/categoriasservicios', peticion)
export const putCategoriaServicio = (id, peticion) =>
  peticionPut(`/categoriasservicios/${id}`, peticion)
export const deleteCategoriaServicio = (id) => peticionDelete(`/categoriasservicios/${id}`)

/* Servicios adicionales */

export const getServiciosAdicionales = () => peticionGet('/serviciosadicionales')
export const getServicioAdicional = (id) => peticionGet(`/serviciosadicionales/${id}`)
export const getServiciosPrereservables = () => peticionGet('/serviciosadicionales/prereservables')
export const postServicioReservacion = (peticion) => peticionPost('/reservacionservicios', peticion)
export const postServicioAdicional = (peticion) => peticionPost('/serviciosadicionales', peticion)
export const putServicioAdicional = (id, peticion) =>
  peticionPut(`/serviciosadicionales/${id}`, peticion)
export const deleteServicioAdicional = (id) => peticionDelete(`/serviciosadicionales/${id}`)

/* Correlativos SAR */

export const getCorrelativosSar = () => peticionGet('/correlativossar')
export const getCorrelativoSar = (id) => peticionGet(`/correlativossar/${id}`)
export const postCorrelativoSar = (peticion) => peticionPost('/correlativossar', peticion)
export const putCorrelativoSar = (id, peticion) => peticionPut(`/correlativossar/${id}`, peticion)
export const deleteCorrelativoSar = (id) => peticionDelete(`/correlativossar/${id}`)

/* Temporadas altas */

export const getTemporadasAlta = () => peticionGet('/temporadasalta')
export const getTemporadaAlta = (id) => peticionGet(`/temporadasalta/${id}`)
export const postTemporadaAlta = (peticion) => peticionPost('/temporadasalta', peticion)
export const putTemporadaAlta = (id, peticion) => peticionPut(`/temporadasalta/${id}`, peticion)
export const deleteTemporadaAlta = (id) => peticionDelete(`/temporadasalta/${id}`)

/* Facturas */

export const getFacturas = () => peticionGet('/facturas')
export const getFactura = (id) => peticionGet(`/facturas/${id}`)
export const getEstadoCuenta = (idEstancia, descuento) =>
  peticionGet(`/facturas/estado-cuenta/${idEstancia}?descuento=${descuento}`)
export const postFactura = (peticion) => peticionPost('/facturas', peticion)
export const deleteFactura = (id) => peticionDelete(`/facturas/${id}`)

/* Pagos */

export const getPagos = () => peticionGet('/pagos')
export const getPagosFactura = (idFactura) => peticionGet(`/pagos/factura/${idFactura}`)
export const postPago = (peticion) => peticionPost('/pagos', peticion)
export const deletePago = (id) => peticionDelete(`/pagos/${id}`)

/* Metodos de pago (catalogo fijo: solo se leen los activos para registrar pagos) */

export const getMetodosPagoActivos = () => peticionGet('/metodospago?activos=1')

/* LoginEmpledo */

export const postLoginEmpleado = (peticion) => peticionPost('/auth/empleados/login', peticion)

/* Login y registro de clientes (landing) */

export const postLoginCliente = (peticion) => peticionPost('/auth/clientes/login', peticion)
export const postRegistroCliente = (peticion) => peticionPost('/auth/clientes/registro', peticion)
export const putUsuarioCliente = (id, peticion) => peticionPut(`/auth/clientes/${id}`, peticion)

/* Tarjetas del cliente (Mi cuenta) */

export const getTarjetasHuesped = (idHuesped) => peticionGet(`/tarjetas/huesped/${idHuesped}`)
export const postTarjeta = (peticion) => peticionPost('/tarjetas', peticion)
export const deleteTarjeta = (id) => peticionDelete(`/tarjetas/${id}`)
