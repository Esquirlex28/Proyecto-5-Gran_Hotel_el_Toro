import React from 'react'
import { CButton } from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilLockLocked, cilArrowRight } from '@coreui/icons'

const moneda = (valor) =>
  new Intl.NumberFormat('es-HN', {
    style: 'currency',
    currency: 'HNL',
  }).format(valor)

const CartSummary = ({
  titulo = 'Resumen de reservación',
  alojamiento = 0,
  servicios = 0,
  descuento = 0,
  isv = 0,
  turismo = 0,
  porcentajeDescuento,
  porcentajeISV,
  porcentajeTurismo,
  cantidad = 0,
  isAuthenticated = false,
  showButton = true,
  showCount = true,
  onCheckout,
  onLogin,
  disabled = false,
  loading = false,
}) => {
  const subtotal = alojamiento + servicios
  const total = subtotal - descuento + isv + turismo

  const etiqueta = (nombre, porcentaje) =>
    porcentaje != null
      ? `${nombre} (${porcentaje}%)`
      : nombre

  const conceptos = [
    { nombre: 'Alojamiento', valor: alojamiento },
    { nombre: 'Servicios adicionales', valor: servicios },
    { nombre: 'Subtotal', valor: subtotal },
    {
      nombre: etiqueta('Descuento', porcentajeDescuento),
      valor: -descuento,
      esDescuento: true,
    },
    {
      nombre: etiqueta('ISV', porcentajeISV),
      valor: isv,
    },
    {
      nombre: etiqueta('Impuesto al turismo', porcentajeTurismo),
      valor: turismo,
    },
  ]

  const continuar = isAuthenticated ? onCheckout : onLogin

  return (
    <div className="cart-summary">

      <h2 className="cart-summary-title">
        {titulo}
      </h2>

      {showCount && (
        <p className="cart-summary-count">
          {cantidad} {cantidad === 1 ? 'artículo' : 'artículos'}
          {' seleccionados'}
        </p>
      )}

      <hr />

      {conceptos.map((concepto) => (
        <div
          key={concepto.nombre}
          className={`cart-summary-row ${
            concepto.esDescuento
              ? 'cart-summary-discount'
              : ''
          }`}
        >
          <span>{concepto.nombre}</span>
          <span>{moneda(concepto.valor)}</span>
        </div>
      ))}

      <hr />

      <div className="cart-summary-total">
        <strong>Total</strong>
        <strong>{moneda(total)}</strong>
      </div>

      {showButton && (
        <>

          <CButton
            type="button"
            color="primary"
            className="cart-checkout-button w-100 mt-3"
            disabled={
              disabled ||
              loading ||
              cantidad <= 0 ||
              total < 0 ||
              !continuar
            }
            onClick={continuar}
          >
            <CIcon icon={cilLockLocked} className="me-2" />

            {loading
              ? 'Procesando...'
              : isAuthenticated
                ? 'Proceder al pago'
                : 'Iniciar sesión para continuar'}

            <CIcon icon={cilArrowRight} className="ms-2" />
          </CButton>

          {!isAuthenticated && (
            <p className="cart-summary-login">
              Debes iniciar sesión para completar tu reservación.
            </p>
          )}

        </>
      )}

      <p className="cart-summary-note">
        Los importes serán validados antes de confirmar
        la reservación.
      </p>

    </div>
  )
}

export default CartSummary