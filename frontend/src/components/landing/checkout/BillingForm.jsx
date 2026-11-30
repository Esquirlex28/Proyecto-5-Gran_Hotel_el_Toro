import React, { useId } from 'react'
import {
  CRow,
  CCol,
  CFormInput,
  CFormCheck,
  CFormTextarea,
} from '@coreui/react'

import CIcon from '@coreui/icons-react'
import { cilDescription } from '@coreui/icons'

const BillingForm = ({
  values = {},
  errors = {},
  onChange,
  disabled = false,
}) => {
  const id = useId()
  const requiereFactura = Boolean(values.requiereFactura)

  return (
    <div className="checkout-billing-form">

      <h3 className="checkout-section-title">
        <CIcon icon={cilDescription} className="me-2" />
        Datos de facturación
      </h3>

      <p className="checkout-section-description">
        Indica si necesitas datos específicos en tu factura.
      </p>

      <CFormCheck
        id={`${id}-factura`}
        name="requiereFactura"
        label="Deseo ingresar datos de facturación"
        checked={requiereFactura}
        onChange={onChange}
        disabled={disabled}
        className="mb-3"
      />

      {requiereFactura && (
        <CRow className="g-3">

          <CCol xs={12}>
            <CFormInput
              id={`${id}-razonSocial`}
              name="razonSocial"
              label="Nombre o razón social"
              value={values.razonSocial || ''}
              onChange={onChange}
              invalid={Boolean(errors.razonSocial)}
              feedbackInvalid={errors.razonSocial}
              disabled={disabled}
              required
            />
          </CCol>

          <CCol md={6}>
            <CFormInput
              id={`${id}-rtn`}
              name="rtn"
              label="RTN"
              type="text"
              inputMode="numeric"
              maxLength={14}
              value={values.rtn || ''}
              onChange={onChange}
              invalid={Boolean(errors.rtn)}
              feedbackInvalid={errors.rtn}
              disabled={disabled}
              placeholder="Número de RTN"
            />
          </CCol>

          <CCol md={6}>
            <CFormInput
              id={`${id}-correoFactura`}
              name="correoFactura"
              label="Correo de facturación"
              type="email"
              value={values.correoFactura || ''}
              onChange={onChange}
              invalid={Boolean(errors.correoFactura)}
              feedbackInvalid={errors.correoFactura}
              disabled={disabled}
            />
          </CCol>

          <CCol xs={12}>
            <CFormTextarea
              id={`${id}-direccion`}
              name="direccion"
              label="Dirección de facturación"
              rows={3}
              value={values.direccion || ''}
              onChange={onChange}
              invalid={Boolean(errors.direccion)}
              feedbackInvalid={errors.direccion}
              disabled={disabled}
            />
          </CCol>

        </CRow>
      )}

    </div>
  )
}

export default BillingForm