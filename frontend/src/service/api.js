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

/* Correlativos SAR */

export const getCorrelativosSar = () => peticionGet('/correlativossar')
export const getCorrelativoSar = (id) => peticionGet(`/correlativossar/${id}`)
export const postCorrelativoSar = (peticion) => peticionPost('/correlativossar', peticion)
export const putCorrelativoSar = (id, peticion) => peticionPut(`/correlativossar/${id}`, peticion)
export const deleteCorrelativoSar = (id) => peticionDelete(`/correlativossar/${id}`)

/* LoginEmpledo */

export const postLoginEmpleado = (peticion) => peticionPost('/auth/empleados/login', peticion)

/* Login y registro de clientes (landing) */

export const postLoginCliente = (peticion) => peticionPost('/auth/clientes/login', peticion)
export const postRegistroCliente = (peticion) => peticionPost('/auth/clientes/registro', peticion)
