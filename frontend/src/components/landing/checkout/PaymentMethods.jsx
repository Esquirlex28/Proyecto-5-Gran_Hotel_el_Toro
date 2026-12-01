import React, { useId } from 'react'
import { CFormCheck } from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilCreditCard, cilLockLocked } from '@coreui/icons'

const PaymentMethods = ({
  metodos = [],
  selected = '',
  onChange,
  disabled = false,
  error = '',
}) => {
  const id = useId()

  return (
    <div className="checkout-payment-methods">

      <h3 className="checkout-section-title">
        <CIcon icon={cilCreditCard} className="me-2" />
        Método de pago
      </h3>

      <p className="checkout-section-description">
        Selecciona cómo deseas pagar tu reservación.
      </p>

      <div className="payment-method-list">

        {metodos.map((metodo, index) => (
          <label
            key={metodo.id}
            htmlFor={`${id}-${index}`}
            className={`payment-method ${
              selected === metodo.id ? 'active' : ''
            } ${
              metodo.disponible === false ? 'unavailable' : ''
            }`}
          >
            <CFormCheck
              type="radio"
              id={`${id}-${index}`}
              name={`${id}-metodoPago`}
              value={metodo.id}
              checked={selected === metodo.id}
              onChange={() => onChange?.(metodo.id)}
              disabled={
                disabled ||
                metodo.disponible === false ||
                !onChange
              }
            />

            <div className="payment-method-icon">
              <CIcon icon={metodo.icono || cilCreditCard} />
            </div>

            <div className="payment-method-info">

              <strong>{metodo.nombre}</strong>

              {metodo.descripcion && (
                <span>{metodo.descripcion}</span>
              )}

              {metodo.disponible === false && (
                <small className="text-danger">
                  No disponible
                </small>
              )}

            </div>

            {metodo.imagen && (
              <img
                src={metodo.imagen}
                alt={metodo.nombre}
                className="payment-method-logo"
              />
            )}

          </label>
        ))}

      </div>

      {metodos.length === 0 && (
        <p className="text-body-secondary">
          No hay métodos de pago habilitados.
        </p>
      )}

      {error && (
        <p className="text-danger small mt-2">
          {error}
        </p>
      )}

      <div className="payment-security-note">
        <CIcon icon={cilLockLocked} />
        <span>
          El pago será gestionado mediante el método seleccionado.
        </span>
      </div>

    </div>
  )
}

export default PaymentMethods