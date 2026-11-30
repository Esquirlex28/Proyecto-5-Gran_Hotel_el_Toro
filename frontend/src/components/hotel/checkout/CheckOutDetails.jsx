import React from 'react'
import { CRow, CCol } from '@coreui/react'
import HotelCard from '../HotelCard'
import HotelBadge from '../HotelBadge'

const CheckOutDetails = ({ estancia }) => {
  if (!estancia) return null

  const campos = [
    ['Código', estancia.codigo],
    ['Huésped', estancia.huesped],
    ['Habitación', estancia.habitacion],
    ['Fecha de ingreso', estancia.fechaEntrada],
    ['Salida esperada', estancia.salidaEsperada],
    ['Noches facturables', estancia.noches],
  ]

  return (
    <HotelCard title="Información de la estancia">
      <div className="mb-3">
        <HotelBadge
          color={estancia.fechaSalida ? 'secondary' : 'success'}
        >
          {estancia.fechaSalida ? 'Finalizada' : 'Activa'}
        </HotelBadge>
      </div>

      <CRow className="g-3">
        {campos.map(([label, valor]) => (
          <CCol md={6} key={label}>
            <small className="text-body-secondary">
              {label}
            </small>

            <p className="fw-semibold">
              {valor ?? 'No indicado'}
            </p>
          </CCol>
        ))}
      </CRow>
    </HotelCard>
  )
}

export default CheckOutDetails