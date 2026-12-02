import React from 'react'
import { CButton, CImage } from '@coreui/react'
import CIcon from '@coreui/icons-react'

import {
  cilTrash,
  cilBed,
  cilCalendar,
  cilPeople,
} from '@coreui/icons'

import { QuantitySelector } from '../servicios'

const moneda = (valor) =>
  new Intl.NumberFormat('es-HN', {
    style: 'currency',
    currency: 'HNL',
  }).format(valor)

const CartRoomItem = ({
  habitacion = {},
  onQuantityChange,
  onRemove,
  disabled = false,
}) => {
  const {
    nombre,
    numero,
    imagen,
    llegada,
    salida,
    huespedes = 1,
    noches = 1,
    precioNoche = 0,
    cantidad = 1,
    maxCantidad = 1,
  } = habitacion

  const subtotal = precioNoche * noches * cantidad

  return (
    <div className="cart-room-item">

      <div className="cart-room-image">
        {imagen ? (
          <CImage src={imagen} alt={nombre} />
        ) : (
          <div className="cart-image-placeholder">
            <CIcon icon={cilBed} size="xl" />
          </div>
        )}
      </div>

      <div className="cart-room-info">

        <h4>{nombre}</h4>

        {numero && (
          <span className="cart-room-number">
            Habitación {numero}
          </span>
        )}

        <div className="cart-room-details">

          <span>
            <CIcon icon={cilCalendar} className="me-2" />
            {llegada} — {salida}
          </span>

          <span>
            <CIcon icon={cilPeople} className="me-2" />
            {huespedes} huéspedes
          </span>

          <span>{noches} noches</span>

        </div>

        <div className="cart-room-price">
          {moneda(precioNoche)} por noche
        </div>

      </div>

      <div className="cart-room-actions">

        {onQuantityChange && (
          <QuantitySelector
            value={cantidad}
            min={1}
            max={maxCantidad}
            disabled={disabled}
            onChange={(valor) =>
              onQuantityChange(habitacion, valor)
            }
          />
        )}

        <strong className="cart-item-subtotal">
          {moneda(subtotal)}
        </strong>

        <CButton
          type="button"
          color="danger"
          variant="ghost"
          disabled={disabled || !onRemove}
          onClick={() => onRemove?.(habitacion)}
          aria-label="Eliminar habitación"
        >
          <CIcon icon={cilTrash} />
        </CButton>

      </div>

    </div>
  )
}

export default CartRoomItem