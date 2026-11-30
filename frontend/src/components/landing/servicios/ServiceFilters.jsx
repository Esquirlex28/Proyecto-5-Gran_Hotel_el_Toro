import React from 'react'
import { CButton } from '@coreui/react'

const ServiceFilters = ({
  categorias = [],
  selected = '',
  onChange,
}) => {
  return (
    <div className="service-filters">

      <CButton
        type="button"
        color="primary"
        className={`service-filter ${
          selected === '' ? 'active' : ''
        }`}
        onClick={() => onChange?.('')}
        aria-pressed={selected === ''}
      >
        Todos
      </CButton>

      {categorias.map((categoria) => (
        <CButton
          key={categoria.id}
          type="button"
          color="primary"
          className={`service-filter ${
            selected === categoria.id ? 'active' : ''
          }`}
          onClick={() => onChange?.(categoria.id)}
          aria-pressed={selected === categoria.id}
        >
          {categoria.nombre}
        </CButton>
      ))}

    </div>
  )
}

export default ServiceFilters