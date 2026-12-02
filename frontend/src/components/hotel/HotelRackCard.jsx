import React from 'react'

import HotelCard from './HotelCard'
import HotelBadge from './HotelBadge'

import './hotel.scss'

const coloresRack = {
  Disponible: 'success',
  Ocupada: 'info',
  Reservada: 'warning',
  Sucia: 'orange',
  'En limpieza': 'orange',
  Mantenimiento: 'danger',
}

export const colorRack = (estado) => coloresRack[estado] || 'secondary'

const HotelRackCard = ({ habitacion = {}, onClick, children, className = '' }) => {
  const { numero, estado, tipo, huesped, personas, salida } = habitacion

  const colorTema = colorRack(estado)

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
