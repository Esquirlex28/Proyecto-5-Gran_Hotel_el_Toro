import React from 'react'

import HotelCard from './HotelCard'
import HotelBadge from './HotelBadge'

import './hotel.scss'

// Tarjeta compacta para el rack de habitaciones.
// Sigue el estilo de HotelRoomCard (sin imagen) y el borde toma el color del estado.

// Se busca la palabra clave dentro del estado (ej. "En limpieza" -> limpieza)
const coloresEstado = [
  ['disponible', 'success'],
  ['ocupada', 'info'],
  ['reservada', 'warning'],
  ['mantenimiento', 'danger'],
  ['limpieza', 'warning'],
]

// Devuelve el color de un estado (tambien lo usa la leyenda del rack)
export const colorEstado = (estado) => {
  const estadoActual = String(estado ?? '').toLowerCase()
  const encontrado = coloresEstado.find(([palabra]) => estadoActual.includes(palabra))

  return encontrado ? encontrado[1] : 'secondary'
}

const HotelRackCard = ({ habitacion = {}, onClick, className = '' }) => {
  const { numero, estado, tipo, piso, capacidad } = habitacion

  const color = colorEstado(estado)

  return (
    <HotelCard
      className={`hotel-rack-card hotel-rack-${color} ${onClick ? 'hotel-rack-clickable' : ''} ${className}`}
      bodyClassName="hotel-rack-body"
      hoverable={Boolean(onClick)}
      onClick={onClick ? () => onClick(habitacion) : undefined}
    >
      {/* NUMERO Y TIPO */}

      <h5 className="hotel-rack-title">{numero ?? '—'}</h5>

      <div className="hotel-rack-type" title={tipo}>
        {tipo || 'Habitación'}
      </div>

      {/* ESTADO */}

      <HotelBadge color={color} className="hotel-rack-badge">
        {estado || 'Sin estado'}
      </HotelBadge>

      {/* DATOS BASICOS */}

      <div className="hotel-rack-details">
        {piso && <div>{piso}</div>}

        {capacidad != null && (
          <div>
            {capacidad} {Number(capacidad) === 1 ? 'huésped' : 'huéspedes'}
          </div>
        )}
      </div>
    </HotelCard>
  )
}

export default HotelRackCard
