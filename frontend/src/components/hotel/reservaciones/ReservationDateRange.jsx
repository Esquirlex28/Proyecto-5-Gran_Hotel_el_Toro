
import React from 'react'
import { CRow, CCol } from '@coreui/react'
import HotelDateInput from '../HotelDateInput'

const ReservationDateRange = ({
  entrada = '',
  salida = '',
  onChange,
  minDate,
  disabled = false,
}) => {
  const fechasInvalidas =
    entrada && salida && salida <= entrada

  const noches =
    entrada && salida && !fechasInvalidas
      ? Math.round(
          (
            Date.parse(salida) -
            Date.parse(entrada)
          ) / 86400000,
        )
      : 0

  const cambiarEntrada = (e) => {
    const nuevaEntrada = e.target.value

    onChange?.({
      entrada: nuevaEntrada,
      salida:
        nuevaEntrada && salida <= nuevaEntrada
          ? ''
          : salida,
    })
  }

  const cambiarSalida = (e) => {
    onChange?.({
      entrada,
      salida: e.target.value,
    })
  }

  return (
    <div>
      <CRow className="g-3">

        <CCol md={6}>
          <HotelDateInput
            label="Fecha de entrada"
            value={entrada}
            min={minDate}
            onChange={cambiarEntrada}
            disabled={disabled}
            required
          />
        </CCol>

        <CCol md={6}>
          <HotelDateInput
            label="Fecha de salida"
            value={salida}
            min={entrada || minDate}
            onChange={cambiarSalida}
            disabled={disabled || !entrada}
            required
            error={
              fechasInvalidas
                ? 'La salida debe ser posterior a la entrada.'
                : ''
            }
          />
        </CCol>

      </CRow>

      {noches > 0 && (
        <div className="bg-body-tertiary rounded p-3 mt-3">
          <strong>Total de noches: </strong>
          {noches}
        </div>
      )}
    </div>
  )
}

export default ReservationDateRange
