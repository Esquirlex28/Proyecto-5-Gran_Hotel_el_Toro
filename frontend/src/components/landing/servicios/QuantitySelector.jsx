import React from 'react'
import { CButton } from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilMinus, cilPlus } from '@coreui/icons'

const QuantitySelector = ({
  value = 1,
  min = 1,
  max = Infinity,
  onChange,
  disabled = false,
}) => {
  const cantidad = Number(value)

  return (
    <div className="quantity-selector">

      <CButton
        type="button"
        color="secondary"
        variant="outline"
        className="quantity-button"
        disabled={disabled || cantidad <= min || !onChange}
        onClick={() => onChange?.(cantidad - 1)}
        aria-label="Disminuir cantidad"
      >
        <CIcon icon={cilMinus} />
      </CButton>

      <span className="quantity-value">
        {cantidad}
      </span>

      <CButton
        type="button"
        color="secondary"
        variant="outline"
        className="quantity-button"
        disabled={disabled || cantidad >= max || !onChange}
        onClick={() => onChange?.(cantidad + 1)}
        aria-label="Aumentar cantidad"
      >
        <CIcon icon={cilPlus} />
      </CButton>

    </div>
  )
}

export default QuantitySelector