import React from 'react'
import {
  CFormInput,
  CInputGroup,
  CInputGroupText,
  CButton,
} from '@coreui/react'

import CIcon from '@coreui/icons-react'
import { cilSearch, cilX } from '@coreui/icons'

const ServiceSearch = ({
  value = '',
  onChange,
  onClear,
  placeholder = 'Buscar servicios...',
  disabled = false,
}) => {
  return (
    <CInputGroup className="service-search">

      <CInputGroupText>
        <CIcon icon={cilSearch} />
      </CInputGroupText>

      <CFormInput
        type="text"
        value={value}
        placeholder={placeholder}
        onChange={onChange}
        disabled={disabled}
        aria-label="Buscar servicios"
      />

      {value && onClear && (
        <CButton
          type="button"
          color="secondary"
          variant="outline"
          onClick={onClear}
          disabled={disabled}
          aria-label="Limpiar búsqueda"
        >
          <CIcon icon={cilX} />
        </CButton>
      )}

    </CInputGroup>
  )
}

export default ServiceSearch