
import React, { useState } from 'react'
import { CRow, CCol } from '@coreui/react'

import HotelCard from '../HotelCard'
import HotelInput from '../HotelInput'
import HotelTextarea from '../HotelTextarea'
import HotelButton from '../HotelButton'
import HotelAlert from '../HotelAlert'

import ReservationDateRange from './ReservationDateRange'
import RoomAvailability, {
  habitacionDisponible,
} from './RoomAvailability'

const datosIniciales = {
  huesped: '',
  huespedes: 1,
  entrada: '',
  salida: '',
  anticipo: 0,
  observaciones: '',
}

const ReservationForm = ({
  habitaciones = [],
  reservaciones = [],
  onSubmit,
  onCancel,
}) => {
  const [datos, setDatos] = useState(datosIniciales)
  const [habitacionId, setHabitacionId] = useState(null)
  const [error, setError] = useState('')

  const habitacion = habitaciones.find(
    (item) =>
      String(item.id) === String(habitacionId),
  )

  const noches =
    datos.entrada &&
    datos.salida &&
    datos.salida > datos.entrada
      ? Math.round(
          (
            Date.parse(datos.salida) -
            Date.parse(datos.entrada)
          ) / 86400000,
        )
      : 0

  const total =
    noches * Number(habitacion?.precio || 0)

  const moneda = (valor) =>
    Number(valor || 0).toLocaleString('es-HN', {
      style: 'currency',
      currency: 'HNL',
    })

  const cambiarDatos = (e) => {
    const { name, value } = e.target

    setDatos((anterior) => ({
      ...anterior,
      [name]: value,
    }))

    setError('')
  }

  const cambiarFechas = (fechas) => {
    setDatos((anterior) => ({
      ...anterior,
      ...fechas,
    }))

    setHabitacionId(null)
    setError('')
  }

  const limpiarFormulario = () => {
    setDatos({ ...datosIniciales })
    setHabitacionId(null)
    setError('')
  }

  const enviarFormulario = (e) => {
    e.preventDefault()

    if (!datos.huesped.trim()) {
      setError('Ingrese el nombre del huésped.')
      return
    }

    if (noches <= 0) {
      setError('Seleccione fechas válidas.')
      return
    }

    if (
      !habitacion ||
      !habitacionDisponible(
        habitacion,
        reservaciones,
        datos.entrada,
        datos.salida,
      )
    ) {
      setError('Seleccione una habitación disponible.')
      return
    }

    const cantidad = Number(datos.huespedes)

    if (
      !Number.isInteger(cantidad) ||
      cantidad < 1 ||
      cantidad > habitacion.capacidad
    ) {
      setError(
        'La cantidad de huéspedes supera la capacidad o no es válida.',
      )
      return
    }

    const anticipo = Number(datos.anticipo)

    if (
      !Number.isFinite(anticipo) ||
      anticipo < 0 ||
      anticipo > total
    ) {
      setError(
        'El anticipo no puede ser negativo ni superar el total estimado.',
      )
      return
    }

    const nuevaReservacion = {
      ...datos,
      huesped: datos.huesped.trim(),
      habitacion: habitacion.numero,
      habitacionId: habitacion.id,
      huespedes: cantidad,
      anticipo,
      precioNoche: Number(habitacion.precio),
      noches,
      total,
      estado: 1,
    }

    setError('')

    onSubmit?.(nuevaReservacion)
  }

  return (
    <HotelCard
      title="Nueva reservación"
      subtitle="Registro de alojamiento"
      className="mb-4"
    >

      <form onSubmit={enviarFormulario}>

        {error && (
          <HotelAlert color="danger">
            {error}
          </HotelAlert>
        )}

        <CRow className="g-3 mb-4">

          <CCol md={8}>
            <HotelInput
              label="Nombre del huésped"
              name="huesped"
              value={datos.huesped}
              onChange={cambiarDatos}
              required
            />
          </CCol>

          <CCol md={4}>
            <HotelInput
              label="Cantidad de huéspedes"
              name="huespedes"
              type="number"
              min={1}
              value={datos.huespedes}
              onChange={cambiarDatos}
              required
            />
          </CCol>

        </CRow>

        <ReservationDateRange
          entrada={datos.entrada}
          salida={datos.salida}
          onChange={cambiarFechas}
        />

        <hr className="my-4" />

        <RoomAvailability
          habitaciones={habitaciones}
          reservaciones={reservaciones}
          entrada={datos.entrada}
          salida={datos.salida}
          selectedId={habitacionId}
          onSelect={(valor) => {
            setHabitacionId(valor.id)
            setError('')
          }}
        />

        <CRow className="g-3 mt-2">

          <CCol md={6}>
            <HotelInput
              label="Anticipo"
              name="anticipo"
              type="number"
              min={0}
              step="0.01"
              value={datos.anticipo}
              onChange={cambiarDatos}
            />
          </CCol>

          <CCol xs={12}>
            <HotelTextarea
              label="Observaciones"
              name="observaciones"
              value={datos.observaciones}
              onChange={cambiarDatos}
              maxLength={500}
              showCount
            />
          </CCol>

        </CRow>

        {habitacion && (
          <div className="bg-body-tertiary rounded p-3 mt-4">

            <h5>Resumen de reservación</h5>

            <div className="d-flex justify-content-between">
              <span>Habitación</span>
              <strong>{habitacion.numero}</strong>
            </div>

            <div className="d-flex justify-content-between mt-2">
              <span>Precio por noche</span>
              <strong>
                {moneda(habitacion.precio)}
              </strong>
            </div>

            <div className="d-flex justify-content-between mt-2">
              <span>Noches</span>
              <strong>{noches}</strong>
            </div>

            <hr />

            <div className="d-flex justify-content-between">
              <strong>Alojamiento estimado</strong>
              <strong>{moneda(total)}</strong>
            </div>

            <small className="text-body-secondary">
              No incluye impuestos, servicios ni tarifas
              especiales de temporada.
            </small>

          </div>
        )}

        <div className="d-flex justify-content-end flex-wrap gap-2 mt-4">

          <HotelButton
            type="button"
            color="secondary"
            variant="outline"
            onClick={() => {
              limpiarFormulario()
              onCancel?.()
            }}
          >
            Cancelar
          </HotelButton>

          <HotelButton
            type="submit"
            disabled={!habitacion || noches <= 0}
          >
            Registrar reservación
          </HotelButton>

        </div>

      </form>

    </HotelCard>
  )
}

export default ReservationForm
