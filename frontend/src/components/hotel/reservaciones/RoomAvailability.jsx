
import React from 'react'
import { CRow, CCol } from '@coreui/react'

import HotelCard from '../HotelCard'
import HotelBadge from '../HotelBadge'
import HotelButton from '../HotelButton'
import HotelAlert from '../HotelAlert'

export const habitacionDisponible = (
  habitacion,
  reservaciones,
  entrada,
  salida,
) => {
  if (!entrada || !salida || salida <= entrada) {
    return false
  }

  if (
    habitacion.estado === 'Mantenimiento' ||
    habitacion.bloqueada
  ) {
    return false
  }

  const existeReservacion = reservaciones.some(
    (reserva) =>
      String(reserva.habitacion) ===
        String(habitacion.numero) &&
      [1, 2].includes(Number(reserva.estado)) &&
      entrada < reserva.salida &&
      salida > reserva.entrada,
  )

  return !existeReservacion
}

const RoomAvailability = ({
  habitaciones = [],
  reservaciones = [],
  entrada = '',
  salida = '',
  selectedId,
  onSelect,
  // Seleccion multiple: lista de ids marcados y funcion para marcar/desmarcar
  selectedIds,
  onToggle,
}) => {
  const multiple = Array.isArray(selectedIds)

  if (!entrada || !salida || salida <= entrada) {
    return (
      <HotelAlert color="info">
        Seleccione las fechas de entrada y salida
        para consultar las habitaciones.
      </HotelAlert>
    )
  }

  const disponibles = habitaciones.filter(
    (habitacion) =>
      habitacionDisponible(
        habitacion,
        reservaciones,
        entrada,
        salida,
      ),
  )

  const moneda = (valor) =>
    Number(valor || 0).toLocaleString('es-HN', {
      style: 'currency',
      currency: 'HNL',
    })

  return (
    <div className="mb-4">

      <div className="d-flex justify-content-between align-items-center mb-3">
        <h5 className="mb-0">
          Disponibilidad de habitaciones
        </h5>

        <HotelBadge color="success">
          {disponibles.length} disponibles
        </HotelBadge>
      </div>

      {habitaciones.length === 0 && (
        <HotelAlert color="warning">
          No hay habitaciones registradas.
        </HotelAlert>
      )}

      <CRow className="g-3">

        {habitaciones.map((habitacion) => {
          const disponible = habitacionDisponible(
            habitacion,
            reservaciones,
            entrada,
            salida,
          )

          const seleccionada =
            disponible &&
            (multiple
              ? selectedIds.some((id) => String(id) === String(habitacion.id))
              : String(selectedId) === String(habitacion.id))

          return (
            <CCol
              key={habitacion.id}
              md={6}
              xl={4}
            >
              <HotelCard
                title={`Habitación ${habitacion.numero}`}
                subtitle={habitacion.tipo}
                className={
                  `h-100 ${seleccionada
                    ? 'border-primary'
                    : ''}`
                }
              >
                <div className="mb-3">
                  <HotelBadge
                    color={
                      disponible
                        ? 'success'
                        : 'danger'
                    }
                  >
                    {disponible
                      ? 'Disponible'
                      : 'No disponible'}
                  </HotelBadge>
                </div>

                <p>
                  Capacidad: {habitacion.capacidad}
                  {' '}personas
                </p>

                <p>
                  <strong>
                    {moneda(habitacion.precio)}
                  </strong>
                  {' '}/ noche
                </p>

                <HotelButton
                  type="button"
                  className="w-100"
                  disabled={
                    !disponible || (seleccionada && !multiple)
                  }
                  variant={
                    seleccionada
                      ? undefined
                      : 'outline'
                  }
                  onClick={() =>
                    multiple
                      ? onToggle?.(habitacion)
                      : onSelect?.(habitacion)
                  }
                >
                  {seleccionada
                    ? multiple
                      ? 'Quitar'
                      : 'Seleccionada'
                    : disponible
                      ? 'Seleccionar'
                      : 'No disponible'}
                </HotelButton>

              </HotelCard>
            </CCol>
          )
        })}

      </CRow>

      {disponibles.length === 0 &&
        habitaciones.length > 0 && (
          <div className="mt-3">
            <HotelAlert color="warning">
              No hay habitaciones disponibles
              para estas fechas.
            </HotelAlert>
          </div>
        )}

    </div>
  )
}

export default RoomAvailability
