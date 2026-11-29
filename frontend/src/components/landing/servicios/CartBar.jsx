import React from 'react'
import { CButton } from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilCart, cilArrowRight } from '@coreui/icons'

const CartBar = ({
  cantidad = 0,
  total = 0,
  onContinue,
  visible = true,
  disabled = false,
}) => {
  if (!visible) return null

  const totalFormateado = new Intl.NumberFormat('es-HN', {
    style: 'currency',
    currency: 'HNL',
  }).format(total)

  return (
    <div className="service-cart-bar">

      <div className="service-cart-info">

        <div className="service-cart-icon">
          <CIcon icon={cilCart} size="xl" />

          <span className="service-cart-count">
            {cantidad}
          </span>
        </div>

        <div>
          <span className="service-cart-label">
            {cantidad} {cantidad === 1 ? 'artículo' : 'artículos'}
            {' en el carrito'}
          </span>

          <strong className="service-cart-total">
            {totalFormateado}
          </strong>
        </div>

      </div>

      <CButton
        type="button"
        color="primary"
        className="service-cart-continue"
        disabled={disabled || cantidad === 0 || !onContinue}
        onClick={onContinue}
      >
        Ver carrito
        <CIcon icon={cilArrowRight} className="ms-2" />
      </CButton>

    </div>
  )
}

export default CartBar