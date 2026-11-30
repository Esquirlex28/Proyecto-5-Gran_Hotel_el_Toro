import React, { useId } from 'react'
import { CFormSwitch, CFormLabel, CFormText } from '@coreui/react'

import './hotel.scss'

// INTERRUPTOR PARA CAMPOS DE ACTIVO / INACTIVO
//
// Uso:
//   <HotelSwitch
//     label="Estado"
//     name="Estado"
//     checked={pais.Estado === 1}
//     onChange={(e) => setPais({ ...pais, Estado: e.target.checked ? 1 : 0 })}
//   />

const HotelSwitch = ({
  id,
  label,
  name,
  checked = false,
  onChange,
  activeText = 'Activo',
  inactiveText = 'Inactivo',
  disabled = false,
  helpText,
  className = '',
  ...props
}) => {
  const generatedId = useId()
  const inputId = id || generatedId

  return (
    <div className={`hotel-switch-group ${className}`}>
      {/* ETIQUETA DEL CAMPO */}

      {label && <CFormLabel htmlFor={inputId}>{label}</CFormLabel>}

      {/* INTERRUPTOR CON EL TEXTO DEL ESTADO ACTUAL */}

      <CFormSwitch
        {...props}
        id={inputId}
        name={name}
        checked={checked}
        onChange={onChange}
        disabled={disabled}
        size="lg"
        label={
          <span className={checked ? 'hotel-switch-active' : 'hotel-switch-inactive'}>
            {checked ? activeText : inactiveText}
          </span>
        }
        className="hotel-switch"
      />

      {helpText && <CFormText className="hotel-switch-help">{helpText}</CFormText>}
    </div>
  )
}

export default HotelSwitch
