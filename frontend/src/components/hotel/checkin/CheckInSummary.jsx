import React from 'react'
import HotelCard from '../HotelCard'
import HotelBadge from '../HotelBadge'
import HotelButton from '../HotelButton'
import HotelAlert from '../HotelAlert'

const CheckInSummary = ({
  reservacion,
  habitacion,
  acompanantes = [],
  huespedVerificado = false,
  habitacionConfirmada = false,
  loading = false,
  onConfirm,
}) => {
  if (!reservacion) return null

  const capacidadValida =
    Number(habitacion?.capacidad) >=
    acompanantes.length + 1

  const permitido =
    Number(reservacion.estado) === 1 &&
    huespedVerificado &&
    habitacionConfirmada &&
    habitacion?.listaParaCheckIn === true &&
    capacidadValida

  return (
    <HotelCard title="Resumen de Check-in">
      <p>Reservación: {reservacion.codigo}</p>
      <p>Huésped: {reservacion.huesped}</p>
      <p>Habitación: {habitacion?.numero || 'Sin asignar'}</p>
      <p>Entrada esperada: {reservacion.entrada}</p>
      <p>Salida esperada: {reservacion.salida}</p>
      <p>Acompañantes: {acompanantes.length}</p>

      <div className="d-flex flex-wrap gap-2 mb-3">
        <HotelBadge
          color={huespedVerificado ? 'success' : 'warning'}
        >
          {huespedVerificado
            ? 'Huésped verificado'
            : 'Verificación pendiente'}
        </HotelBadge>

        <HotelBadge
          color={habitacionConfirmada ? 'success' : 'warning'}
        >
          {habitacionConfirmada
            ? 'Habitación confirmada'
            : 'Habitación pendiente'}
        </HotelBadge>
      </div>

      {!permitido && (
        <HotelAlert color="warning">
          Complete las verificaciones y compruebe
          la capacidad de la habitación.
        </HotelAlert>
      )}

      <HotelButton
        type="button"
        className="w-100"
        disabled={!permitido || loading}
        loading={loading}
        onClick={() =>
          onConfirm?.({
            reservacion,
            habitacion,
            acompanantes,
          })
        }
      >
        Confirmar Check-in
      </HotelButton>
    </HotelCard>
  )
}

export default CheckInSummary