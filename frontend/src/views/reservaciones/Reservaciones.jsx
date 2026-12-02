import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CRow, CCol } from '@coreui/react'

import { cilPlus, cilCalendar, cilBan } from '@coreui/icons'

import {
  HotelPageHeader,
  HotelButton,
  HotelCard,
  HotelTable,
  HotelSearch,
  HotelSelect,
  HotelConfirm,
  HotelResultModal,
  HotelAlert,
  HotelLoader,
  HotelPagination,
} from '../../components/hotel'
import { HotelCalendar } from '../../components/hotel/reservaciones'
import ReservationStatus from '../../components/hotel/reservaciones/ReservationStatus'

import { getReservaciones, patchCancelarReservacion } from '../../service/api'

const RESERVACIONES_POR_PAGINA = 10

const formatearFecha = (fecha) => String(fecha).slice(0, 10).split('-').reverse().join('/')

const formatearPrecio = (precio) =>
  new Intl.NumberFormat('es-HN', { style: 'currency', currency: 'HNL' }).format(Number(precio))

const Reservaciones = () => {
  const navigate = useNavigate()

  const [reservaciones, setReservaciones] = useState([])
  const [busqueda, setBusqueda] = useState('')
  const [estado, setEstado] = useState('')
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  // PAGINACION
  const [pagina, setPagina] = useState(1)

  // CANCELAR: reservacion seleccionada (null = confirmacion cerrada)
  const [reservacionCancelar, setReservacionCancelar] = useState(null)
  const [cancelando, setCancelando] = useState(false)

  // RESULTADO DE LA CANCELACION: null = sin mostrar, { ok, mensaje } = mostrar modal
  const [resultado, setResultado] = useState(null)

  // OBTENER RESERVACIONES DESDE EL BACKEND

  const cargarReservaciones = () => {
    getReservaciones()
      .then((res) => {
        if (!res.ok) {
          setError(res.mensaje)
          return
        }
        setReservaciones(
          res.datos.map((r) => ({ ...r, Clave: `${r.ID_Reservacion}-${r.ID_Habitacion}` })),
        )
      })
      .catch(() => setError('No fue posible conectar con el servidor.'))
      .finally(() => setCargando(false))
  }

  useEffect(() => {
    cargarReservaciones()
  }, [])

  // CANCELAR RESERVACION

  const cancelarReservacion = () => {
    setCancelando(true)

    patchCancelarReservacion(reservacionCancelar.ID_Reservacion)
      .then((res) => {
        setResultado({
          ok: Boolean(res.ok),
          mensaje: res.mensaje || (res.ok ? 'Reservación cancelada.' : 'No fue posible cancelar.'),
        })

        if (res.ok) {
          cargarReservaciones()
        }
      })
      .catch(() => setResultado({ ok: false, mensaje: 'No fue posible conectar con el servidor.' }))
      .finally(() => {
        setCancelando(false)
        setReservacionCancelar(null)
      })
  }

  // RESERVACIONES PARA EL CALENDARIO (sin las canceladas)

  const eventosCalendario = reservaciones
    .filter((r) => Number(r.Estado) !== 4)
    .map((r) => ({
      id: r.Clave,
      entrada: String(r.Fecha_Entrada_Esperada).slice(0, 10),
      salida: String(r.Fecha_Salida_Esperada).slice(0, 10),
      estado: r.Estado,
      habitacion: r.Numero_Habitacion,
      huesped: r.Huesped,
    }))

  // BUSCADOR Y FILTRO DE ESTADO

  const reservacionesFiltradas = reservaciones.filter(
    (r) =>
      (estado === '' || Number(r.Estado) === Number(estado)) &&
      [r.Codigo_Reservacion, r.Huesped, r.Documento, r.Numero_Habitacion, r.Nombre_Tipo]
        .map((valor) => String(valor ?? ''))
        .join(' ')
        .toLowerCase()
        .includes(busqueda.trim().toLowerCase()),
  )

  // PAGINACION: solo se dibujan las reservaciones de la pagina actual

  const reservacionesPagina = reservacionesFiltradas.slice(
    (pagina - 1) * RESERVACIONES_POR_PAGINA,
    pagina * RESERVACIONES_POR_PAGINA,
  )

  // COLUMNAS DE LA TABLA

  const columns = [
    {
      key: 'Codigo_Reservacion',
      label: 'Código',
      render: (r) => <strong>{r.Codigo_Reservacion}</strong>,
    },
    {
      key: 'Huesped',
      label: 'Huésped',
      render: (r) => (
        <>
          <div>{r.Huesped}</div>
          <small className="text-body-secondary">{r.Documento}</small>
        </>
      ),
    },
    {
      key: 'Numero_Habitacion',
      label: 'Habitación',
      render: (r) => (
        <>
          <div>{r.Numero_Habitacion}</div>
          <small className="text-body-secondary">{r.Nombre_Tipo}</small>
        </>
      ),
    },
    {
      key: 'Fecha_Entrada_Esperada',
      label: 'Entrada',
      render: (r) => formatearFecha(r.Fecha_Entrada_Esperada),
    },
    {
      key: 'Fecha_Salida_Esperada',
      label: 'Salida',
      render: (r) => formatearFecha(r.Fecha_Salida_Esperada),
    },
    {
      key: 'Noches',
      label: 'Noches',
    },
    {
      key: 'Monto_Anticipo',
      label: 'Anticipo',
      render: (r) => formatearPrecio(r.Monto_Anticipo),
    },
    {
      key: 'Estado',
      label: 'Estado',
      render: (r) => <ReservationStatus estado={Number(r.Estado)} />,
    },
    {
      key: 'acciones',
      label: 'Acciones',
      className: 'text-center',
      render: (r) =>
        Number(r.Estado) === 1 ? (
          <HotelButton
            color="danger"
            size="sm"
            variant="outline"
            icon={cilBan}
            onClick={() => setReservacionCancelar(r)}
          >
            Cancelar
          </HotelButton>
        ) : (
          <span className="text-body-secondary">—</span>
        ),
    },
  ]

  return (
    <>
      {/* ENCABEZADO PRINCIPAL */}

      <HotelPageHeader
        title="Motor de reservas"
        description="Calendario de ocupación y registro de reservaciones con cotización y anticipo."
        icon={cilCalendar}
        actions={
          <HotelButton
            color="primary"
            variant="outline"
            icon={cilPlus}
            onClick={() => navigate('/panel/reservaciones/form')}
          >
            Nueva reservación
          </HotelButton>
        }
      />

      {/* MENSAJE DE ERROR */}

      {error && (
        <HotelAlert color="danger" title="Error de conexión" className="mb-4">
          {error}
        </HotelAlert>
      )}

      {/* CALENDARIO DE RESERVACIONES */}

      {!cargando && !error && (
        <HotelCard className="mb-4">
          <HotelCalendar
            reservaciones={eventosCalendario}
            onDateSelect={(fecha) => navigate(`/panel/reservaciones/form?entrada=${fecha}`)}
          />
        </HotelCard>
      )}

      {/* TARJETA CON BUSCADOR, FILTRO Y TABLA */}

      <HotelCard
        title="Reservaciones"
        subtitle="Cada fila es una habitación reservada"
        className="mb-4"
      >
        <CRow className="g-3 mb-4 align-items-end">
          <CCol md={8}>
            <HotelSearch
              value={busqueda}
              placeholder="Buscar por código, huésped o habitación..."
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

          <CCol md={4}>
            <HotelSelect
              label="Estado"
              value={estado}
              disabled={cargando || Boolean(error)}
              onChange={(e) => {
                setEstado(e.target.value)
                setPagina(1)
              }}
            >
              <option value="">Todos</option>
              <option value="1">Confirmada</option>
              <option value="2">En curso</option>
              <option value="3">Finalizada</option>
              <option value="4">Cancelada</option>
            </HotelSelect>
          </CCol>
        </CRow>

        {/* INDICADOR DE CARGA */}

        {cargando ? (
          <HotelLoader message="Cargando reservaciones..." />
        ) : (
          !error && (
            <>
              <HotelTable
                columns={columns}
                data={reservacionesPagina}
                rowKey="Clave"
                emptyMessage={
                  busqueda.trim() || estado
                    ? 'No se encontraron reservaciones.'
                    : 'No hay reservaciones registradas.'
                }
              />

              {/* PAGINACION */}

              <HotelPagination
                currentPage={pagina}
                totalItems={reservacionesFiltradas.length}
                pageSize={RESERVACIONES_POR_PAGINA}
                onPageChange={setPagina}
                className="mt-4"
              />
            </>
          )
        )}
      </HotelCard>

      {/* CONFIRMACION PARA CANCELAR */}

      <HotelConfirm
        visible={reservacionCancelar !== null}
        onClose={() => setReservacionCancelar(null)}
        onConfirm={cancelarReservacion}
        loading={cancelando}
        title="Cancelar reservación"
        message={`¿Seguro que deseas cancelar la reservación "${reservacionCancelar?.Codigo_Reservacion ?? ''}"?`}
        confirmText="Cancelar reservación"
        cancelText="Volver"
        color="danger"
        icon={cilBan}
        confirmIcon={cilBan}
      >
        Se cancelan todas las habitaciones de la reservación y quedan libres esas fechas.
      </HotelConfirm>

      {/* RESULTADO DE LA CANCELACION */}

      <HotelResultModal resultado={resultado} onClose={() => setResultado(null)} />
    </>
  )
}

export default Reservaciones
