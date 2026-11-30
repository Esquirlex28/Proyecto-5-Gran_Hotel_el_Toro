

import React, { useState } from 'react'
import {
  CCard,
  CCardBody,
  CAlert,
} from '@coreui/react'

import HotelButton from '../HotelButton'
import HotelConfirm from '../HotelConfirm'

import HotelCalendar from './HotelCalendar'
import ReservationFilters from './ReservationFilters'
import ReservationForm from './ReservationForm'
import ReservationDetails from './ReservationDetails'
import ReservationStatus from './ReservationStatus'

const fechaActual = new Date()

const anio = fechaActual.getFullYear()

const mes = String(
  fechaActual.getMonth() + 1,
).padStart(2, '0')

// HABITACIONES DE PRUEBA

const habitacionesPrueba = [
  {
    id: 1,
    numero: '204',
    tipo: 'Doble Deluxe',
    capacidad: 2,
    precio: 4200,
    estado: 'Disponible',
  },
  {
    id: 2,
    numero: '301',
    tipo: 'Sencilla Deluxe',
    capacidad: 1,
    precio: 3200,
    estado: 'Disponible',
  },
  {
    id: 3,
    numero: '502',
    tipo: 'Junior Suite',
    capacidad: 3,
    precio: 6500,
    estado: 'Disponible',
  },
  {
    id: 4,
    numero: '605',
    tipo: 'Suite Presidencial',
    capacidad: 4,
    precio: 16500,
    estado: 'Disponible',
  },
  {
    id: 5,
    numero: '305',
    tipo: 'Doble Deluxe',
    capacidad: 2,
    precio: 4200,
    estado: 'Mantenimiento',
  },
]

// RESERVACIONES DE PRUEBA

const reservacionesPrueba = [
  {
    id: 1,
    codigo: 'RES-0001',
    huesped: 'Juan Pérez',
    habitacion: '204',
    entrada: `${anio}-${mes}-04`,
    salida: `${anio}-${mes}-07`,
    estado: 1,
    precioNoche: 4200,
    huespedes: 2,
    anticipo: 4200,
  },
  {
    id: 2,
    codigo: 'RES-0002',
    huesped: 'María Hernández',
    habitacion: '301',
    entrada: `${anio}-${mes}-10`,
    salida: `${anio}-${mes}-13`,
    estado: 2,
    precioNoche: 3200,
    huespedes: 1,
    anticipo: 3200,
  },
  {
    id: 3,
    codigo: 'RES-0003',
    huesped: 'Carlos Mejía',
    habitacion: '502',
    entrada: `${anio}-${mes}-15`,
    salida: `${anio}-${mes}-18`,
    estado: 3,
    precioNoche: 6500,
    huespedes: 3,
    anticipo: 6500,
  },
  {
    id: 4,
    codigo: 'RES-0004',
    huesped: 'Ana Reyes',
    habitacion: '605',
    entrada: `${anio}-${mes}-22`,
    salida: `${anio}-${mes}-25`,
    estado: 4,
    precioNoche: 16500,
    huespedes: 4,
    anticipo: 0,
  },
]

const ReservationsDemo = () => {
  const [fecha, setFecha] = useState('')
  const [reserva, setReserva] = useState(null)

  // NUEVOS ESTADOS

  const [reservaciones, setReservaciones] =
    useState(reservacionesPrueba)

  const [filtros, setFiltros] = useState({
    busqueda: '',
    estado: '',
    habitacion: '',
  })

  const [mostrarFormulario, setMostrarFormulario] =
    useState(false)

  const [mostrarDetalles, setMostrarDetalles] =
    useState(false)

  const [cancelacion, setCancelacion] =
    useState(null)

  const [mensaje, setMensaje] = useState('')

  // FILTRAR RESERVACIONES

  const reservacionesFiltradas = reservaciones.filter(
    (item) => {
      const busqueda = (filtros.busqueda || '')
        .trim()
        .toLowerCase()

      const coincideBusqueda =
        `${item.codigo} ${item.huesped} ${item.habitacion}`
          .toLowerCase()
          .includes(busqueda)

      const coincideEstado =
        !filtros.estado ||
        String(item.estado) === String(filtros.estado)

      const coincideHabitacion =
        !filtros.habitacion ||
        String(item.habitacion) ===
          String(filtros.habitacion)

      return (
        coincideBusqueda &&
        coincideEstado &&
        coincideHabitacion
      )
    },
  )

  // AGREGAR RESERVACION

  const agregarReservacion = (datos) => {
    setReservaciones((anteriores) => {
      const nuevoId =
        Math.max(
          0,
          ...anteriores.map((item) => item.id),
        ) + 1

      const nuevaReservacion = {
        ...datos,
        id: nuevoId,
        codigo: `RES-${String(nuevoId).padStart(4, '0')}`,
      }

      return [...anteriores, nuevaReservacion]
    })

    setMostrarFormulario(false)

    setFiltros({
      busqueda: '',
      estado: '',
      habitacion: '',
    })

    setMensaje(
      'Reservación registrada correctamente. Solo demostración.',
    )
  }

  // CANCELAR RESERVACION

  const cancelarReservacion = () => {
    if (!cancelacion) return

    setReservaciones((anteriores) =>
      anteriores.map((item) =>
        item.id === cancelacion.id
          ? { ...item, estado: 4 }
          : item,
      ),
    )

    setReserva((anterior) =>
      anterior?.id === cancelacion.id
        ? { ...anterior, estado: 4 }
        : anterior,
    )

    setCancelacion(null)
    setMostrarDetalles(false)

    setMensaje(
      'Reservación cancelada correctamente. Solo demostración.',
    )
  }

  return (
    <div className="mb-5">

      <h2 className="mb-4">
        Componentes de reservaciones
      </h2>

      <CAlert color="info">
        Estas reservaciones son datos de prueba.
        No se realizan cambios en MySQL.
      </CAlert>

      {mensaje && (
        <CAlert
          color="success"
          dismissible
          onClose={() => setMensaje('')}
        >
          {mensaje}
        </CAlert>
      )}

      {/* ESTADOS DE RESERVACIONES */}

      <CCard className="mb-4">

        <CCardBody>

          <h5 className="mb-3">
            ReservationStatus
          </h5>

          <div className="d-flex flex-wrap gap-3">

            {[1, 2, 3, 4].map((estado) => (
              <ReservationStatus
                key={estado}
                estado={estado}
              />
            ))}

          </div>

        </CCardBody>

      </CCard>

      {/* FILTROS DE RESERVACIONES */}

      <ReservationFilters
        filtros={filtros}
        habitaciones={habitacionesPrueba}
        onChange={setFiltros}
      />

      {/* BOTON PARA NUEVA RESERVACION */}

      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">

        <span>
          {reservacionesFiltradas.length}
          {' '}reservaciones encontradas
        </span>

        <HotelButton
          onClick={() =>
            setMostrarFormulario(
              !mostrarFormulario,
            )
          }
        >
          {mostrarFormulario
            ? 'Ocultar formulario'
            : 'Nueva reservación'}
        </HotelButton>

      </div>

      {/* FORMULARIO DE RESERVACION */}

      {mostrarFormulario && (
        <ReservationForm
          habitaciones={habitacionesPrueba}
          reservaciones={reservaciones}
          onSubmit={agregarReservacion}
          onCancel={() =>
            setMostrarFormulario(false)
          }
        />
      )}

      {/* CALENDARIO ORIGINAL */}

      <CCard className="mb-4">

        <CCardBody>

          <h5 className="mb-3">
            HotelCalendar
          </h5>

          <HotelCalendar
            reservaciones={reservacionesFiltradas}
            onDateSelect={(valor) => {
              setFecha(valor)
              setReserva(null)
            }}
            onReservationSelect={(valor) => {
              setReserva(valor)
              setFecha('')
            }}
          />

          {fecha && (
            <CAlert color="info" className="mt-3">
              Fecha seleccionada: {fecha}
            </CAlert>
          )}

          {reserva && (
            <CCard className="mt-3">

              <CCardBody>

                <h5>Reservación seleccionada</h5>

                <div className="mb-3">
                  <ReservationStatus
                    estado={reserva.estado}
                  />
                </div>

                <p>
                  <strong>Código: </strong>
                  {reserva.codigo}
                </p>

                <p>
                  <strong>Huésped: </strong>
                  {reserva.huesped}
                </p>

                <p>
                  <strong>Habitación: </strong>
                  {reserva.habitacion}
                </p>

                <p>
                  <strong>Entrada: </strong>
                  {reserva.entrada}
                </p>

                <p className="mb-0">
                  <strong>Salida: </strong>
                  {reserva.salida}
                </p>

                <div className="d-flex flex-wrap gap-2 mt-3">

                  <HotelButton
                    variant="outline"
                    onClick={() =>
                      setMostrarDetalles(true)
                    }
                  >
                    Ver detalles completos
                  </HotelButton>

                  {Number(reserva.estado) === 1 && (
                    <HotelButton
                      color="danger"
                      variant="outline"
                      onClick={() =>
                        setCancelacion(reserva)
                      }
                    >
                      Cancelar reservación
                    </HotelButton>
                  )}

                </div>

              </CCardBody>

            </CCard>
          )}

        </CCardBody>

      </CCard>

      {/* MODAL DE DETALLES */}

      <ReservationDetails
        visible={mostrarDetalles}
        reservacion={reserva}
        onClose={() =>
          setMostrarDetalles(false)
        }
        onCancel={(valor) => {
          setMostrarDetalles(false)
          setCancelacion(valor)
        }}
      />

      {/* CONFIRMACION DE CANCELACION */}

      <HotelConfirm
        visible={Boolean(cancelacion)}
        title="Cancelar reservación"
        message="¿Está seguro de cancelar esta reservación?"
        confirmText="Cancelar reservación"
        color="danger"
        onClose={() => setCancelacion(null)}
        onConfirm={cancelarReservacion}
      >
        Esta acción solamente modifica los datos
        de demostración.
      </HotelConfirm>

    </div>
  )
}

export default ReservationsDemo
