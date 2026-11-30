import React from 'react'
import { CRow, CCol } from '@coreui/react'
import HotelCard from '../HotelCard'
import HotelCheckbox from '../HotelCheckbox'
import HotelAlert from '../HotelAlert'

const CheckInGuest = ({
  huesped,
  verificado = false,
  onVerify,
}) => {
  if (!huesped) {
    return (
      <HotelAlert color="info">
        Seleccione una reservación.
      </HotelAlert>
    )
  }

  const campos = [
    ['Nombre completo', huesped.nombre],
    ['Identidad', huesped.dni],
    ['Pasaporte', huesped.pasaporte],
    ['Nacionalidad', huesped.nacionalidad],
    ['Teléfono', huesped.telefono],
    ['Correo electrónico', huesped.correo],
  ]

  return (
    <HotelCard title="Verificación del huésped">
      <CRow className="g-3">
        {campos.map(([label, valor]) => (
          <CCol md={6} key={label}>
            <small className="text-body-secondary">
              {label}
            </small>

            <p className="fw-semibold">
              {valor || 'No registrado'}
            </p>
          </CCol>
        ))}
      </CRow>

      <hr />

      <HotelCheckbox
        label="He verificado los datos y documentos del huésped"
        checked={verificado}
        onChange={(e) => onVerify?.(e.target.checked)}
      />
    </HotelCard>
  )
}

export default CheckInGuest
