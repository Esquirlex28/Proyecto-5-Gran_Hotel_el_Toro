import React from 'react'
import CIcon from '@coreui/icons-react'
import { cilCheck } from '@coreui/icons'
import { CRow, CCol } from '@coreui/react'

const RoomAmenities = ({
  comodidades = [],
  titulo = 'Comodidades incluidas',
}) => {
  return (
    <div className="room-amenities">

      <h3 className="room-amenities-title">
        {titulo}
      </h3>

      {comodidades.length === 0 ? (
        <p className="text-body-secondary">
          No hay comodidades registradas.
        </p>
      ) : (
        <CRow xs={{ cols: 1 }} sm={{ cols: 2 }} className="g-3">

          {comodidades.map((comodidad, index) => (
            <CCol key={index}>

              <div className="room-amenity-item">
                <CIcon icon={comodidad.icono || cilCheck} />

                <span>{comodidad.nombre}</span>
              </div>

            </CCol>
          ))}

        </CRow>
      )}

    </div>
  )
}

export default RoomAmenities