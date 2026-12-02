
import React from 'react'
import HotelBadge from '../HotelBadge'

const estados = {
  1: { nombre: 'Confirmada', color: 'primary' },
  2: { nombre: 'En curso', color: 'success' },
  3: { nombre: 'Finalizada', color: 'secondary' },
  4: { nombre: 'Cancelada', color: 'danger' },
}

const ReservationStatus = ({ estado, pill = true }) => {
  const informacion = estados[estado] || {
    nombre: 'Desconocido',
    color: 'secondary',
  }

  return (
    <HotelBadge
      color={informacion.color}
      pill={pill}
    >
      {informacion.nombre}
    </HotelBadge>
  )
}

export default ReservationStatus
