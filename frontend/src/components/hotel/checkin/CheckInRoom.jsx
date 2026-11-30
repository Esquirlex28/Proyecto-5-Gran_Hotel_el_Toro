import React from 'react'
import HotelCard from '../HotelCard'
import HotelBadge from '../HotelBadge'
import HotelCheckbox from '../HotelCheckbox'
import HotelAlert from '../HotelAlert'

const CheckInRoom = ({
  habitacion,
  confirmada = false,
  onConfirm,
}) => {
  if (!habitacion) {
    return (
      <HotelAlert color="info">
        No hay una habitación asignada.
      </HotelAlert>
    )
  }

  const lista = habitacion.listaParaCheckIn === true

  return (
    <HotelCard
      title={`Habitación ${habitacion.numero}`}
      subtitle={habitacion.tipo}
    >
      <HotelBadge color={lista ? 'success' : 'danger'}>
        {habitacion.estado}
      </HotelBadge>

      <p className="mt-3">
        Capacidad: {habitacion.capacidad} personas
      </p>

      <p>
        Vista: {habitacion.vista || 'No indicada'}
      </p>

      {!lista && (
        <HotelAlert color="warning">
          La habitación todavía no está habilitada
          para el ingreso.
        </HotelAlert>
      )}

      <HotelCheckbox
        label="Confirmar habitación asignada"
        checked={lista && confirmada}
        disabled={!lista}
        onChange={(e) => onConfirm?.(e.target.checked)}
      />
    </HotelCard>
  )
}

export default CheckInRoom