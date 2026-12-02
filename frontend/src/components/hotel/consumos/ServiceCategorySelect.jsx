import React from 'react'
import HotelSelect from '../HotelSelect'

const ServiceCategorySelect = ({
  categorias = [],
  value = '',
  onChange,
  disabled = false,
}) => {
  return (
    <HotelSelect
      label="Categoría de servicio"
      value={value}
      disabled={disabled}
      onChange={(e) => onChange?.(e.target.value)}
    >
      <option value="">Todas las categorías</option>

      {categorias
        .filter((item) => Number(item.estado ?? 1) === 1)
        .map((item) => (
          <option key={item.id} value={item.id}>
            {item.nombre}
          </option>
        ))}
    </HotelSelect>
  )
}

export default ServiceCategorySelect