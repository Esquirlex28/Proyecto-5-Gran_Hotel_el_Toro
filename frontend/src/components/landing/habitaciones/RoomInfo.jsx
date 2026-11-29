import React from 'react'
import CIcon from '@coreui/icons-react'
import {
  cilPeople,
  cilBed,
  cilLocationPin,
  cilBuilding,
} from '@coreui/icons'

const RoomInfo = ({
  nombre,
  descripcion,
  capacidad,
  cama,
  vista,
  piso,
  disponibles,
}) => {
  return (
    <div className="room-info">

      <span className="room-info-label">
        GRAN HOTEL EL TORO
      </span>

      <h2 className="room-info-title">
        {nombre}
      </h2>

      <div className="room-info-features">

        {capacidad != null && (
          <span>
            <CIcon icon={cilPeople} />
            Hasta {capacidad} huéspedes
          </span>
        )}

        {cama && (
          <span>
            <CIcon icon={cilBed} />
            {cama}
          </span>
        )}

        {vista && (
          <span>
            <CIcon icon={cilLocationPin} />
            {vista}
          </span>
        )}

        {piso != null && (
          <span>
            <CIcon icon={cilBuilding} />
            Piso {piso}
          </span>
        )}

      </div>

      {disponibles != null && (
        <p className="room-info-availability">
          {disponibles > 0
            ? `${disponibles} habitaciones disponibles`
            : 'Sin habitaciones disponibles'}
        </p>
      )}

      {descripcion && (
        <p className="room-info-description">
          {descripcion}
        </p>
      )}

    </div>
  )
}

export default RoomInfo