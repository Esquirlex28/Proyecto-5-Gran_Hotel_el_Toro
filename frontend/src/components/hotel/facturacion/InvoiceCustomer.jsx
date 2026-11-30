import React from 'react'
import { CRow, CCol } from '@coreui/react'

const InvoiceCustomer = ({
  cliente = {},
}) => {
  const campos = [
    ['Cliente', cliente.nombre],
    ['RTN', cliente.rtn],
    ['Identidad / Pasaporte', cliente.documento],
    ['Correo', cliente.correo],
    ['Habitación', cliente.habitacion],
    ['Reservación', cliente.reservacion],
  ]

  return (
    <div className="border rounded p-3 mb-3">
      <h6>Datos del cliente</h6>

      <CRow className="g-2">
        {campos.map(([label, valor]) => (
          <CCol md={6} key={label}>
            <small className="text-body-secondary">
              {label}
            </small>

            <div className="fw-semibold">
              {valor || 'No indicado'}
            </div>
          </CCol>
        ))}
      </CRow>
    </div>
  )
}

export default InvoiceCustomer