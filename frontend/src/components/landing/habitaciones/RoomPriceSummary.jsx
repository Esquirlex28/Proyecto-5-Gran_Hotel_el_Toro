import React from 'react'
import { CButton } from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilCart } from '@coreui/icons'

const moneda = (valor) =>
  new Intl.NumberFormat('es-HN', {
    style: 'currency',
    currency: 'HNL',
  }).format(valor)

const RoomPriceSummary = ({
  precioNoche = 0,
  noches = 0,
  cantidad = 1,
  servicios = 0,
  descuento = 0,
  isv = 0,
  turismo = 0,
  onAddToCart,
  disabled = false,
  loading = false,
}) => {
  const alojamiento = precioNoche * noches * cantidad
  const subtotal = alojamiento + servicios
  const total = subtotal - descuento + isv + turismo

  const conceptos = [
    { nombre: 'Alojamiento', valor: alojamiento },
    { nombre: 'Servicios adicionales', valor: servicios },
    { nombre: 'Subtotal', valor: subtotal },
    { nombre: 'Descuento', valor: -descuento },
    { nombre: 'ISV', valor: isv },
    { nombre: 'Impuesto al turismo', valor: turismo },
  ]

  return (
    <div className="room-price-summary">

      <div className="room-price-heading">
        <h2>{moneda(precioNoche)}</h2>
        <span>Por noche</span>
      </div>

      <div className="room-price-stay">
        {cantidad} {cantidad === 1 ? 'habitación' : 'habitaciones'}
        {' · '}
        {noches} {noches === 1 ? 'noche' : 'noches'}
      </div>

      <hr />

      <h3>Desglose de precios</h3>

      {conceptos.map((concepto) => (
        <div
          key={concepto.nombre}
          className={`room-price-row ${
            concepto.nombre === 'Descuento'
              ? 'room-price-discount'
              : ''
          }`}
        >
          <span>{concepto.nombre}</span>
          <span>{moneda(concepto.valor)}</span>
        </div>
      ))}

      <hr />

      <div className="room-price-total">
        <strong>Total estimado</strong>
        <strong>{moneda(total)}</strong>
      </div>

      {onAddToCart && (
        <CButton
          type="button"
          color="primary"
          className="room-cart-button w-100 mt-3"
          disabled={disabled || loading || noches <= 0 || cantidad <= 0}
          onClick={onAddToCart}
        >
          <CIcon icon={cilCart} className="me-2" />

          {loading
            ? 'Agregando...'
            : 'Agregar al carrito'}
        </CButton>
      )}

      <p className="room-price-note">
        El importe final está sujeto a disponibilidad
        y validación de precios.
      </p>

    </div>
  )
}

export default RoomPriceSummary