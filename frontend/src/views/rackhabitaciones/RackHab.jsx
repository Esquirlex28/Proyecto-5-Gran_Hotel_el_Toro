import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CRow, CCol } from '@coreui/react'
import { cilPlus, cilBed } from '@coreui/icons'

import { getHabitaciones } from '../../service/api'

import {
  HotelPageHeader,
  HotelButton,
  HotelSearch,
  HotelEmpty,
  HotelLoader,
  HotelAlert,
  HotelRoomCard,
  HotelSelect,
  HotelPagination,
  HotelRackCard,
  HotelBadge,
} from '../../components/hotel'
import { colorEstado } from '../../components/hotel/HotelRackCard'

const RackHabitaciones = () => {
  const navigate = useNavigate()

  const [habitaciones, setHabitaciones] = useState([])
  const [busqueda, setBusqueda] = useState('')
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  // FILTROS ('' = todos)
  const [filtroEstado, setFiltroEstado] = useState('')
  const [filtroTipo, setFiltroTipo] = useState('')
  const [filtroPiso, setFiltroPiso] = useState('')

  // PAGINACION
  const [pagina, setPagina] = useState(1)

  // OBTENER HABITACIONES DESDE EL BACKEND
  useEffect(() => {
    getHabitaciones()
      .then((res) => {
        if (!res.ok) {
          setError(res.mensaje)
          return
        }
        setHabitaciones(res.datos)
      })
      .catch(() => setError('No fue posible conectar con el servidor.'))
      .finally(() => setCargando(false))
  }, [])

  // OPCIONES DE LOS FILTROS
  // Se sacan de las habitaciones cargadas, sin repetir y en orden alfabetico

  const valoresUnicos = (campo) => {
    const lista = []

    habitaciones.forEach((h) => {
      if (h[campo] && !lista.includes(h[campo])) {
        lista.push(h[campo])
      }
    })

    // numeric: true ordena "Piso 2" antes que "Piso 10"
    return lista.sort((a, b) => String(a).localeCompare(String(b), 'es', { numeric: true }))
  }

  const estados = valoresUnicos('Nombre_Estado')
  const tipos = valoresUnicos('Nombre_Tipo')
  const pisos = valoresUnicos('Nombre_Piso')

  // BUSCADOR Y FILTROS
  // El buscador revisa todos los datos de la tarjeta; los selects comparan el valor exacto

  const textoBusqueda = busqueda.trim().toLowerCase()

  const coincideBusqueda = (h) =>
    [
      h.Numero_Habitacion,
      h.Nombre_Estado,
      h.Nombre_Tipo,
      h.Nombre_Piso,
      h.Tipo_Vista,
      h.Capacidad_Maxima,
      h.Tarifa_Base,
      h.Comodidades,
    ]
      .map((valor) => String(valor ?? ''))
      .join(' ')
      .toLowerCase()
      .includes(textoBusqueda)

  const habitacionesFiltradas = habitaciones.filter(
    (h) =>
      coincideBusqueda(h) &&
      (!filtroEstado || h.Nombre_Estado === filtroEstado) &&
      (!filtroTipo || h.Nombre_Tipo === filtroTipo) &&
      (!filtroPiso || h.Nombre_Piso === filtroPiso),
  )

  // AGRUPAR POR PISO
  // Solo se muestran los pisos que tienen habitaciones despues de aplicar los filtros

  const pisosConHabitaciones = pisos.filter((piso) =>
    habitacionesFiltradas.some((h) => h.Nombre_Piso === piso),
  )

  const hayFiltros = Boolean(busqueda.trim() || filtroEstado || filtroTipo || filtroPiso)

  // Al cambiar cualquier filtro se regresa a la pagina 1 (ver los onChange de abajo)

  const limpiarFiltros = () => {
    setBusqueda('')
    setFiltroEstado('')
    setFiltroTipo('')
    setFiltroPiso('')
    setPagina(1)
  }

  return (
    <>
      {/* ENCABEZADO DE LA PANTALLA */}

      <HotelPageHeader
        title="CRUD de las habitaciones"
        description="Aquí encontrarás las habitaciones registradas para poder gestionarlas."
        icon={cilBed}
      />

      {/* BUSCADOR Y FILTROS */}

      <CRow className="g-3 mb-4 align-items-end">
        <CCol md={6} lg={3}>
          <HotelSearch
            value={busqueda}
            placeholder="Buscar habitación..."
            disabled={cargando || Boolean(error)}
            onChange={(e) => {
              setBusqueda(e.target.value)
              setPagina(1)
            }}
            onClear={() => {
              setBusqueda('')
              setPagina(1)
            }}
          />
        </CCol>

        <CCol md={6} lg={3}>
          <HotelSelect
            value={filtroEstado}
            disabled={cargando || Boolean(error)}
            onChange={(e) => {
              setFiltroEstado(e.target.value)
              setPagina(1)
            }}
          >
            <option value="">Todos los estados</option>
            {estados.map((estado) => (
              <option key={estado} value={estado}>
                {estado}
              </option>
            ))}
          </HotelSelect>
        </CCol>

        <CCol md={6} lg={3}>
          <HotelSelect
            value={filtroTipo}
            disabled={cargando || Boolean(error)}
            onChange={(e) => {
              setFiltroTipo(e.target.value)
              setPagina(1)
            }}
          >
            <option value="">Todos los tipos</option>
            {tipos.map((tipo) => (
              <option key={tipo} value={tipo}>
                {tipo}
              </option>
            ))}
          </HotelSelect>
        </CCol>

        <CCol md={6} lg={3}>
          <HotelSelect
            value={filtroPiso}
            disabled={cargando || Boolean(error)}
            onChange={(e) => {
              setFiltroPiso(e.target.value)
              setPagina(1)
            }}
          >
            <option value="">Todos los pisos</option>
            {pisos.map((piso) => (
              <option key={piso} value={piso}>
                {piso}
              </option>
            ))}
          </HotelSelect>
        </CCol>
      </CRow>

      {/* MENSAJE DE ERROR */}

      {error && (
        <HotelAlert color="danger" title="Error de conexión" className="mb-4">
          {error}
        </HotelAlert>
      )}

      {/* INDICADOR DE CARGA */}

      {cargando ? (
        <HotelLoader message="Cargando habitaciones..." />
      ) : (
        !error && (
          <>
            {/* CANTIDAD DE HABITACIONES */}

            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
              <span className="text-body-secondary">
                {habitacionesFiltradas.length} de {habitaciones.length} habitaciones.
              </span>

              {hayFiltros && (
                <HotelButton color="secondary" variant="ghost" size="sm" onClick={limpiarFiltros}>
                  Limpiar filtros
                </HotelButton>
              )}
            </div>

            {/* LEYENDA DE COLORES POR ESTADO */}

            <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
              <span className="text-body-secondary small">Leyenda:</span>

              {estados.map((estado) => (
                <HotelBadge key={estado} color={colorEstado(estado)}>
                  {estado} ({habitaciones.filter((h) => h.Nombre_Estado === estado).length})
                </HotelBadge>
              ))}
            </div>

            {/* LISTADO DE HABITACIONES */}

            {habitacionesFiltradas.length > 0 ? (
              <>
                {pisosConHabitaciones.map((piso) => {
                  const habitacionesDelPiso = habitacionesFiltradas.filter(
                    (h) => h.Nombre_Piso === piso,
                  )

                  return (
                    <div key={piso} className="mb-4">
                      {/* TITULO DEL PISO */}

                      <h5 className="mb-3">
                        {piso}{' '}
                        <span className="text-body-secondary fs-6 fw-normal">
                          · {habitacionesDelPiso.length}{' '}
                          {habitacionesDelPiso.length === 1 ? 'habitación' : 'habitaciones'}
                        </span>
                      </h5>

                      {/* HABITACIONES DEL PISO */}

                      <CRow
                        xs={{ cols: 2 }}
                        sm={{ cols: 3 }}
                        md={{ cols: 4 }}
                        lg={{ cols: 6 }}
                        xl={{ cols: 8 }}
                        className="g-3"
                      >
                        {habitacionesDelPiso.map((h) => (
                          <CCol key={h.ID_Habitacion}>
                            <HotelRackCard
                              habitacion={{
                                numero: h.Numero_Habitacion,
                                tipo: h.Nombre_Tipo,
                                capacidad: h.Capacidad_Maxima,
                                estado: h.Nombre_Estado,
                              }}
                              onClick={() => navigate(`/panel/habitaciones/${h.ID_Habitacion}`)}
                            />
                          </CCol>
                        ))}
                      </CRow>
                    </div>
                  )
                })}
              </>
            ) : (
              /* ESTADO VACIO */

              <HotelEmpty
                title={
                  hayFiltros ? 'No se encontraron habitaciones' : 'No hay habitaciones registradas'
                }
                description={
                  hayFiltros
                    ? 'Intente con otro número, estado, tipo o piso.'
                    : 'Agregue una habitación para comenzar.'
                }
                actionText={hayFiltros ? 'Limpiar filtros' : 'Crear habitación'}
                actionIcon={hayFiltros ? undefined : cilPlus}
                onAction={() => {
                  if (hayFiltros) {
                    limpiarFiltros()
                  } else {
                    navigate('/panel/habitaciones/form')
                  }
                }}
              />
            )}
          </>
        )
      )}
    </>
  )
}

export default RackHabitaciones
