import React from 'react'
import { CButton, CImage } from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilTrash } from '@coreui/icons'

import { QuantitySelector } from '../servicios'

const moneda = (valor) =>
  new Intl.NumberFormat('es-HN', {
    style: 'currency',
    currency: 'HNL',
  }).format(valor)

const CartServiceItem = ({
  servicio = {},
  onQuantityChange,
  onRemove,
  disabled = false,
}) => {
  const {
    nombre,
    descripcion,
    imagen,
    categoria,
    precio = 0,
    unidad = 'servicio',
    cantidad = 1,
    maxCantidad = Infinity,
  } = servicio

  const subtotal = precio * cantidad

  return (
    <div className="cart-service-item">

      <div className="cart-service-image">
        {imagen ? (
          <CImage src={imagen} alt={nombre} />
        ) : (
          <div className="cart-image-placeholder">
            Sin fotografía
          </div>
        )}
      </div>

      <div className="cart-service-info">

        {categoria && (
          <span className="cart-service-category">
            {categoria}
          </span>
        )}

        <h3>{nombre}</h3>

        {descripcion && (
          <p className="cart-service-description">
            {descripcion}
          </p>
        )}

        <div className="cart-service-price">
          {moneda(precio)} por {unidad}
        </div>

        {onQuantityChange && (
          <QuantitySelector
            value={cantidad}
            min={1}
            max={maxCantidad}
            disabled={disabled}
            onChange={(value) =>
              onQuantityChange(servicio, value)
            }
          />
        )}

      </div>

      <div className="cart-service-actions">

        {onRemove && (
          <CButton
            type="button"
            color="danger"
            variant="ghost"
            disabled={disabled}
            onClick={() => onRemove(servicio)}
            aria-label={`Eliminar ${nombre}`}
          >
            <CIcon icon={cilTrash} />
          </CButton>
        )}

        <div className="cart-item-subtotal">
          <span>Subtotal</span>
          <strong>{moneda(subtotal)}</strong>
        </div>

      </div>

    </div>
  )
}

export default CartServiceItem