
import React from 'react'
import CIcon from '@coreui/icons-react'
import { cilCheck } from '@coreui/icons'

import './checkout.scss'

const pasosDefault = [
  { id: 1, nombre: 'Datos del huésped' },
  { id: 2, nombre: 'Pago' },
  { id: 3, nombre: 'Confirmar' },
]

const CheckoutSteps = ({
  currentStep = 1,
  steps = pasosDefault,
  onStepChange,
  disabled = false,
}) => {
  return (
    <nav
      className="checkout-steps"
      aria-label="Progreso de reservación"
    >
      {steps.map((paso, index) => {
        const numero = index + 1
        const completado = numero < currentStep
        const activo = numero === currentStep

        return (
          <div
            key={paso.id}
            className={`checkout-step ${
              completado ? 'completed' : ''
            } ${activo ? 'active' : ''}`}
          >
            <button
              type="button"
              className="checkout-step-button"
              disabled={
                disabled ||
                !completado ||
                !onStepChange
              }
              onClick={() => onStepChange?.(numero)}
              aria-current={activo ? 'step' : undefined}
            >
              <span className="checkout-step-number">
                {completado ? (
                  <CIcon icon={cilCheck} />
                ) : (
                  numero
                )}
              </span>

              <span className="checkout-step-label">
                {paso.nombre}
              </span>
            </button>
          </div>
        )
      })}
    </nav>
  )
}

export default CheckoutSteps
