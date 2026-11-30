import React from 'react'

import HotelCard from './HotelCard'
import HotelBadge from './HotelBadge'

import './hotel.scss'

// La vista v_estado_habitaciones devuelve el color en texto (columna Color).
// Aqui se traduce al color del tema que usan el borde y el badge.
const coloresRack = {
  Verde: 'success',
  Azul: 'info',
  Amarillo: 'warning',
  Naranja: 'orange',
  Rojo: 'danger',
  Gris: 'secondary',
}

export const colorRack = (color) => coloresRack[color] || 'secondary'

const HotelRackCard = ({ habitacion = {}, onClick, children, className = '' }) => {
  const { numero, estado, tipo, color, huesped, personas, salida } = habitacion

  const colorTema = colorRack(color)

  return (
    <HotelCard
      className={`hotel-rack-card hotel-rack-${colorTema} ${onClick ? 'hotel-rack-clickable' : ''} ${className}`}
      bodyClassName="hotel-rack-body"
      hoverable={Boolean(onClick)}
      onClick={onClick ? () => onClick(habitacion) : undefined}
    >
      <h5 className="hotel-rack-title">{numero ?? '—'}</h5>

      <div className="hotel-rack-type" title={tipo}>
        {tipo || 'Habitación'}
      </div>

      <HotelBadge color={colorTema} className="hotel-rack-badge">
        {estado || 'Sin estado'}
      </HotelBadge>

      {huesped && (
        <div className="hotel-rack-details">
          <div title={huesped}>{huesped}</div>

          {personas != null && (
            <div>
              {personas} {Number(personas) === 1 ? 'persona' : 'personas'}
            </div>
          )}

          {salida && <div>Sale: {salida}</div>}
        </div>
      )}

      {children && <div className="hotel-rack-actions">{children}</div>}
    </HotelCard>
  )
}

export default HotelRackCard
