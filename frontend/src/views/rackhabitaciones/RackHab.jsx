import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CRow, CCol } from '@coreui/react'
import { cilGrid } from '@coreui/icons'

import {
  getHabitacionesEstado,
  getEstadosHabitacion,
  patchEstadoHabitacion,
} from '../../service/api'

import {
  HotelPageHeader,
  HotelButton,
  HotelSearch,
  HotelEmpty,
  HotelLoader,
  HotelAlert,
  HotelSelect,
  HotelRackCard,
  HotelBadge,
  HotelModal,
  HotelResultModal,
} from '../../components/hotel'
import { colorRack } from '../../components/hotel/HotelRackCard'

const formatearFecha = (fecha) => (fecha ? new Date(fecha).toLocaleDateString('es-HN') : '')

const RackHabitaciones = () => {
  const navigate = useNavigate()

  const [habitaciones, setHabitaciones] = useState([])
  const [busqueda, setBusqueda] = useState('')
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  const [filtroEstado, setFiltroEstado] = useState('')
  const [filtroTipo, setFiltroTipo] = useState('')
  const [filtroPiso, setFiltroPiso] = useState('')

  const [estadosHabitacion, setEstadosHabitacion] = useState([])
  const [seleccionada, setSeleccionada] = useState(null)
  const [nuevoEstado, setNuevoEstado] = useState('')
  const [guardando, setGuardando] = useState(false)
  const [resultado, setResultado] = useState(null)

  const cargarHabitaciones = () => {
    getHabitacionesEstado()
      .then((res) => {
        if (!res.ok) {
          setError(res.mensaje)
          return
        }
        setError('')
        setHabitaciones(res.datos)
      })
      .catch(() => setError('No fue posible conectar con el servidor.'))
      .finally(() => setCargando(false))
  }

  useEffect(() => {
    cargarHabitaciones()

    getEstadosHabitacion()
      .then((res) => {
        if (res.ok) setEstadosHabitacion(res.datos)
      })
      .catch(() => {})
  }, [])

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

  const textoBusqueda = busqueda.trim().toLowerCase()

  const coincideBusqueda = (h) =>
    [h.Numero_Habitacion, h.Nombre_Estado, h.Nombre_Tipo, h.Nombre_Piso, h.Huesped_Actual]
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

  const pisosConHabitaciones = pisos.filter((piso) =>
    habitacionesFiltradas.some((h) => h.Nombre_Piso === piso),
  )

  const hayFiltros = Boolean(busqueda.trim() || filtroEstado || filtroTipo || filtroPiso)

  const limpiarFiltros = () => {
    setBusqueda('')
    setFiltroEstado('')
    setFiltroTipo('')
    setFiltroPiso('')
  }

  // El color de cada estado sale de la columna Color de la vista
  const colorDeEstado = (estado) =>
    colorRack(habitaciones.find((h) => h.Nombre_Estado === estado)?.Color)

  const abrirModal = (h) => {
    setSeleccionada(h)
    setNuevoEstado(h.Nombre_Estado)
  }

  const cerrarModal = () => {
    if (!guardando) setSeleccionada(null)
  }

  const guardarEstado = () => {
    setGuardando(true)

    patchEstadoHabitacion(seleccionada.ID_Habitacion, { Nombre_Estado: nuevoEstado })
      .then((res) => {
        setResultado({
          ok: res.ok,
          mensaje: res.ok
            ? `La habitación ${seleccionada.Numero_Habitacion} ahora está "${nuevoEstado}".`
            : res.mensaje,
        })
        if (res.ok) cargarHabitaciones()
      })
      .catch(() => setResultado({ ok: false, mensaje: 'No fue posible conectar con el servidor.' }))
      .finally(() => {
        setGuardando(false)
        setSeleccionada(null)
      })
  }

  return (
    <>
      <HotelPageHeader
        title="Rack de habitaciones"
        description="Estado en tiempo real de cada habitación, organizado por piso. Toca una habitación para cambiar su estado."
        icon={cilGrid}
      />

      <CRow className="g-3 mb-4 align-items-end">
        <CCol md={6} lg={3}>
          <HotelSearch
            value={busqueda}
            placeholder="Buscar habitación o huésped..."
            disabled={cargando || Boolean(error)}
            onChange={(e) => setBusqueda(e.target.value)}
            onClear={() => setBusqueda('')}
          />
        </CCol>

        <CCol md={6} lg={3}>
          <HotelSelect
            value={filtroEstado}
            disabled={cargando || Boolean(error)}
            onChange={(e) => setFiltroEstado(e.target.value)}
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
            onChange={(e) => setFiltroTipo(e.target.value)}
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
            onChange={(e) => setFiltroPiso(e.target.value)}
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

      {error && (
        <HotelAlert color="danger" title="Error de conexión" className="mb-4">
          {error}
        </HotelAlert>
      )}

      {cargando ? (
        <HotelLoader message="Cargando habitaciones..." />
      ) : (
        !error && (
          <>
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

            <div className="d-flex flex-wrap align-items-center gap-2 mb-4">
              <span className="text-body-secondary small">Leyenda:</span>

              {estados.map((estado) => (
                <HotelBadge key={estado} color={colorDeEstado(estado)}>
                  {estado} ({habitaciones.filter((h) => h.Nombre_Estado === estado).length})
                </HotelBadge>
              ))}
            </div>

            {habitacionesFiltradas.length > 0 ? (
              pisosConHabitaciones.map((piso) => {
                const habitacionesDelPiso = habitacionesFiltradas.filter(
                  (h) => h.Nombre_Piso === piso,
                )

                return (
                  <div key={piso} className="mb-4">
                    <h5 className="mb-3">
                      {piso}{' '}
                      <span className="text-body-secondary fs-6 fw-normal">
                        · {habitacionesDelPiso.length}{' '}
                        {habitacionesDelPiso.length === 1 ? 'habitación' : 'habitaciones'}
                      </span>
                    </h5>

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
                              estado: h.Nombre_Estado,
                              color: h.Color,
                              huesped: h.Huesped_Actual,
                              personas: h.Personas,
                              salida: formatearFecha(h.Fecha_Salida_Esperada),
                            }}
                            onClick={() => abrirModal(h)}
                          />
                        </CCol>
                      ))}
                    </CRow>
                  </div>
                )
              })
            ) : (
              /* ESTADO VACIO */

              <HotelEmpty
                title={
                  hayFiltros ? 'No se encontraron habitaciones' : 'No hay habitaciones registradas'
                }
                description={
                  hayFiltros
                    ? 'Intente con otro número, huésped, estado, tipo o piso.'
                    : 'Registre habitaciones para verlas en el rack.'
                }
                actionText={hayFiltros ? 'Limpiar filtros' : 'Ir a habitaciones'}
                onAction={() => {
                  if (hayFiltros) {
                    limpiarFiltros()
                  } else {
                    navigate('/panel/habitaciones')
                  }
                }}
              />
            )}
          </>
        )
      )}

      <HotelModal
        visible={seleccionada !== null}
        onClose={cerrarModal}
        title={`Habitación ${seleccionada?.Numero_Habitacion ?? ''}`}
        subtitle={`${seleccionada?.Nombre_Tipo ?? ''} · ${seleccionada?.Nombre_Piso ?? ''}`}
        footer={
          <>
            <HotelButton
              color="secondary"
              variant="outline"
              disabled={guardando}
              onClick={() => navigate(`/panel/habitaciones/${seleccionada?.ID_Habitacion}`)}
            >
              Ver detalles
            </HotelButton>

            <HotelButton
              color="primary"
              disabled={guardando || nuevoEstado === seleccionada?.Nombre_Estado}
              onClick={guardarEstado}
            >
              {guardando ? 'Guardando...' : 'Cambiar estado'}
            </HotelButton>
          </>
        }
      >
        {seleccionada?.Huesped_Actual && (
          <div className="mb-3">
            <div>
              <strong>Huésped:</strong> {seleccionada.Huesped_Actual}
            </div>
            <div>
              <strong>Personas:</strong> {seleccionada.Personas}
            </div>
            <div>
              <strong>Entrada:</strong> {formatearFecha(seleccionada.Fecha_Entrada)}
            </div>
            <div>
              <strong>Salida esperada:</strong> {formatearFecha(seleccionada.Fecha_Salida_Esperada)}
            </div>
          </div>
        )}

        <HotelSelect
          label="Estado de la habitación"
          value={nuevoEstado}
          disabled={guardando}
          onChange={(e) => setNuevoEstado(e.target.value)}
        >
          {estadosHabitacion.map((e) => (
            <option key={e.ID_Estado_Habitacion} value={e.Nombre_Estado}>
              {e.Nombre_Estado}
            </option>
          ))}
        </HotelSelect>
      </HotelModal>

      <HotelResultModal resultado={resultado} onClose={() => setResultado(null)} />
    </>
  )
}

export default RackHabitaciones
