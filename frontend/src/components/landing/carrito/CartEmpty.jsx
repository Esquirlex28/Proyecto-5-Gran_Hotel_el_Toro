import React from 'react'
import { CButton } from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilCart, cilArrowLeft } from '@coreui/icons'

const CartEmpty = ({
  titulo = 'Tu carrito está vacío',
  descripcion = 'Explora nuestras habitaciones y servicios para comenzar tu reservación.',
  buttonText = 'Explorar habitaciones',
  onContinue,
}) => {
  return (
    <div className="cart-empty">

      <div className="cart-empty-icon">
        <CIcon icon={cilCart} />
      </div>

      <h2 className="cart-empty-title">
        {titulo}
      </h2>

      <p className="cart-empty-description">
        {descripcion}
      </p>

      {onContinue && (
        <CButton
          type="button"
          color="primary"
          className="cart-empty-button"
          onClick={onContinue}
        >
          <CIcon icon={cilArrowLeft} className="me-2" />
          {buttonText}
        </CButton>
      )}

    </div>
  )
}

export default CartEmpty