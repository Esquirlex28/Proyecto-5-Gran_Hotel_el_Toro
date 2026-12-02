import React from 'react'
import HotelSelect from '../HotelSelect'

const PaymentMethodSelector = ({
  metodos = [],
  value = '',
  onChange,
  disabled = false,
}) => {
  return (
    <HotelSelect
      label="Método de pago"
      value={value}
      disabled={disabled}
      onChange={(e) => onChange?.(e.target.value)}
    >
      <option value="">Seleccione un método</option>

      {metodos
        .filter((item) => Number(item.estado ?? 1) === 1)
        .map((item) => (
          <option key={item.id} value={item.id}>
            {item.nombre}
          </option>
        ))}
    </HotelSelect>
  )
}

export default PaymentMethodSelector