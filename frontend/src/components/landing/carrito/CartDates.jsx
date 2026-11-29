import React, { useId } from 'react'
import {
  CRow,
  CCol,
  CFormInput,
  CFormLabel,
  CFormSelect,
  CButton,
} from '@coreui/react'

import CIcon from '@coreui/icons-react'
import { cilCalendar, cilCheck } from '@coreui/icons'

const CartDates = ({
  values = {},
  capacidad = 1,
  onChange,
  onUpdate,
  disabled = false,
  loading = false,
}) => {
  const id = useId()

  const hoy = new Date()

  const fechaMinima = new Date(
    hoy.getTime() - hoy.getTimezoneOffset() * 60000,
  ).toISOString().split('T')[0]

  const fechasValidas =
    values.llegada &&
    values.salida &&
    values.llegada >= fechaMinima &&
    values.salida > values.llegada

  const noches = fechasValidas
    ? (Date.parse(values.salida) -
        Date.parse(values.llegada)) / 86400000
    : 0

  const huespedesValidos =
    Number(values.huespedes || 1) >= 1 &&
    Number(values.huespedes || 1) <= capacidad

  return (
    <div className="cart-dates">

      <h3 className="cart-dates-title">
        <CIcon icon={cilCalendar} className="me-2" />
        Fechas de estancia
      </h3>

      <CRow className="g-3">

        <CCol xs={12} md={4}>
          <CFormLabel htmlFor={`${id}-llegada`}>
            Fecha de llegada
          </CFormLabel>

          <CFormInput
            id={`${id}-llegada`}
            type="date"
            name="llegada"
            min={fechaMinima}
            value={values.llegada || ''}
            onChange={onChange}
            disabled={disabled || loading}
          />
        </CCol>

        <CCol xs={12} md={4}>
          <CFormLabel htmlFor={`${id}-salida`}>
            Fecha de salida
          </CFormLabel>

          <CFormInput
            id={`${id}-salida`}
            type="date"
            name="salida"
            min={values.llegada || fechaMinima}
            value={values.salida || ''}
            onChange={onChange}
            disabled={disabled || loading}
          />
        </CCol>

        <CCol xs={12} md={4}>
          <CFormLabel htmlFor={`${id}-huespedes`}>
            Huéspedes
          </CFormLabel>

          <CFormSelect
            id={`${id}-huespedes`}
            name="huespedes"
            value={values.huespedes || 1}
            onChange={onChange}
            disabled={disabled || loading}
          >
            {Array.from({ length: capacidad }, (_, i) => (
              <option key={i + 1} value={i + 1}>
                {i + 1} {i === 0 ? 'huésped' : 'huéspedes'}
              </option>
            ))}
          </CFormSelect>
        </CCol>

      </CRow>

      {values.llegada && values.salida && !fechasValidas && (
        <p className="text-danger small mt-3">
          Selecciona fechas de estancia válidas.
          La salida debe ser posterior a la llegada.
        </p>
      )}

      <div className="cart-dates-footer">

        <span className="cart-dates-nights">
          {noches} {noches === 1 ? 'noche' : 'noches'}
          {' de estancia'}
        </span>

        {onUpdate && (
          <CButton
            type="button"
            color="primary"
            className="cart-dates-update"
            disabled={
              disabled ||
              loading ||
              !fechasValidas ||
              !huespedesValidos
            }
            onClick={() => onUpdate({ ...values, noches })}
          >
            <CIcon icon={cilCheck} className="me-2" />

            {loading
              ? 'Actualizando...'
              : 'Actualizar estancia'}
          </CButton>
        )}

      </div>

    </div>
  )
}

export default CartDates