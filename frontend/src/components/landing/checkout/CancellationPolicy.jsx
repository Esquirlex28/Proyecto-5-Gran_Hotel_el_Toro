import React, { useId } from 'react'
import { CFormCheck, CButton } from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilDescription, cilShieldAlt } from '@coreui/icons'

const CancellationPolicy = ({
  politicas = [],
  accepted = false,
  onChange,
  onViewTerms,
  disabled = false,
  error = '',
}) => {
  const id = useId()

  return (
    <div className="checkout-cancellation-policy">

      <h3 className="checkout-section-title">
        <CIcon icon={cilDescription} className="me-2" />
        Políticas de cancelación
      </h3>

      <p className="checkout-section-description">
        Revisa las condiciones aplicables a tu reservación.
      </p>

      <div className="cancellation-policy-content">

        {politicas.length === 0 ? (
          <p className="text-body-secondary">
            No hay políticas disponibles para consultar.
          </p>
        ) : (
          politicas.map((politica, index) => (
            <div
              key={politica.id ?? index}
              className="cancellation-policy-item"
            >
              <strong>{politica.titulo}</strong>
              <p>{politica.descripcion}</p>
            </div>
          ))
        )}

      </div>

      {onViewTerms && (
        <CButton
          type="button"
          color="link"
          className="cancellation-terms-link"
          onClick={onViewTerms}
        >
          Consultar términos y condiciones
        </CButton>
      )}

      <hr />

      <CFormCheck
        id={`${id}-politicas`}
        name="aceptaPoliticas"
        checked={accepted}
        label="He leído y acepto las políticas de cancelación y los términos de la reservación."
        onChange={(e) => onChange?.(e.target.checked)}
        disabled={
          disabled ||
          !onChange ||
          politicas.length === 0
        }
        invalid={Boolean(error)}
        required
      />

      {error && (
        <p className="text-danger small mt-2">
          {error}
        </p>
      )}

      <div className="cancellation-policy-note">
        <CIcon icon={cilShieldAlt} />
        <span>
          Las condiciones aplicables serán verificadas
          antes de confirmar la reservación.
        </span>
      </div>

    </div>
  )
}

export default CancellationPolicy