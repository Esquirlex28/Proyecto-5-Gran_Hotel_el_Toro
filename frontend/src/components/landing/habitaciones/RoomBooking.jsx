import React from 'react'
import {
  CRow,
  CCol,
  CFormInput,
  CFormSelect,
  CFormLabel,
  CButton,
} from '@coreui/react'

import CIcon from '@coreui/icons-react'
import { cilSearch } from '@coreui/icons'

const RoomBooking = ({
  values = {},
  habitaciones = [],
  capacidad = 1,
  onChange,
  onSearch,
  loading = false,
  disabled = false,
}) => {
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
    ? (Date.parse(values.salida) - Date.parse(values.llegada)) / 86400000
    : 0

  return (
    <div className="room-booking">

      <CRow className="g-3">

        <CCol xs={12} sm={6}>
          <CFormLabel htmlFor="room-llegada">
            Llegada
          </CFormLabel>

          <CFormInput
            id="room-llegada"
            type="date"
            name="llegada"
            min={fechaMinima}
            value={values.llegada || ''}
            onChange={onChange}
            disabled={disabled || loading}
          />
        </CCol>

        <CCol xs={12} sm={6}>
          <CFormLabel htmlFor="room-salida">
            Salida
          </CFormLabel>

          <CFormInput
            id="room-salida"
            type="date"
            name="salida"
            min={values.llegada || fechaMinima}
            value={values.salida || ''}
            onChange={onChange}
            disabled={disabled || loading}
          />
        </CCol>

        <CCol xs={12}>
          <CFormLabel htmlFor="room-huespedes">
            Huéspedes
          </CFormLabel>

          <CFormSelect
            id="room-huespedes"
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

        {onSearch && (
          <CCol xs={12}>
            <CButton
              type="button"
              color="primary"
              className="room-search-button w-100"
              disabled={!fechasValidas || loading || disabled}
              onClick={() => onSearch(values)}
            >
              <CIcon icon={cilSearch} className="me-2" />

              {loading
                ? 'Buscando...'
                : 'Consultar disponibilidad'}
            </CButton>
          </CCol>
        )}

        <CCol xs={12}>
          <CFormLabel htmlFor="room-habitacion">
            Habitación disponible
          </CFormLabel>

          <CFormSelect
            id="room-habitacion"
            name="habitacion"
            value={values.habitacion || ''}
            onChange={onChange}
            disabled={
              disabled ||
              loading ||
              !fechasValidas ||
              habitaciones.length === 0
            }
          >
            <option value="">
              Seleccionar habitación
            </option>

            {habitaciones.map((habitacion) => (
              <option
                key={habitacion.id}
                value={habitacion.id}
              >
                {habitacion.nombre}
              </option>
            ))}
          </CFormSelect>
        </CCol>

      </CRow>

      {noches > 0 && (
        <div className="room-booking-nights">
          {noches} {noches === 1 ? 'noche' : 'noches'} de estancia
        </div>
      )}

    </div>
  )
}

export default RoomBooking