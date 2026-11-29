import React from 'react'
import { CButton } from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilCart } from '@coreui/icons'

const CartButton = ({
  cantidad = 0,
  onClick,
  showLabel = true,
  disabled = false,
}) => {
  return (
    <CButton
      type="button"
      color="primary"
      className="cart-navbar-button"
      onClick={onClick}
      disabled={disabled || !onClick}
      aria-label={`Ver carrito, ${cantidad} artículos`}
    >
      <CIcon icon={cilCart} size="lg" />

      {showLabel && (
        <span>Mi carrito</span>
      )}

      <span className="cart-navbar-count">
        {cantidad}
      </span>

    </CButton>
  )
}

export default CartButton