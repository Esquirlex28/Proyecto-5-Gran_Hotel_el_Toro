import React, { useId } from 'react'
import { CFormCheck, CButton } from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilCreditCard, cilArrowRight } from '@coreui/icons'

const moneda = (valor) =>
  new Intl.NumberFormat('es-HN', {
    style: 'currency',
    currency: 'HNL',
  }).format(valor)

const PaymentSummary = ({
  total = 0,
  porcentajeAnticipo = 0,
  permitirAnticipo = false,
  modalidad = 'completo',
  onChange,
  onPay,
  disabled = false,
  loading = false,
}) => {
  const id = useId()

  const anticipoDisponible =
    permitirAnticipo &&
    porcentajeAnticipo > 0 &&
    porcentajeAnticipo < 100

  const anticipo =
    Math.round(total * porcentajeAnticipo) / 100

  const esAnticipo =
    anticipoDisponible && modalidad === 'anticipo'

  const importePagar = esAnticipo ? anticipo : total

  const saldoPendiente =
    Math.round((total - importePagar) * 100) / 100

  return (
    <div className="checkout-payment-summary">

      <h3 className="checkout-section-title">
        <CIcon icon={cilCreditCard} className="me-2" />
        Modalidad de pago
      </h3>

      <p className="checkout-section-description">
        Selecciona cuánto deseas pagar en este momento.
      </p>

      <div className="payment-option">

        <CFormCheck
          id={`${id}-completo`}
          name={`${id}-modalidad`}
          type="radio"
          label="Pago completo"
          checked={!esAnticipo}
          onChange={() => onChange?.('completo')}
          disabled={disabled || loading || !onChange}
        />

        <strong>{moneda(total)}</strong>

      </div>

      {anticipoDisponible && (
        <div className="payment-option">

          <CFormCheck
            id={`${id}-anticipo`}
            name={`${id}-modalidad`}
            type="radio"
            label={`Anticipo del ${porcentajeAnticipo}%`}
            checked={esAnticipo}
            onChange={() => onChange?.('anticipo')}
            disabled={disabled || loading || !onChange}
          />

          <strong>{moneda(anticipo)}</strong>

        </div>
      )}

      <div className="payment-breakdown">

        <div className="payment-summary-row">
          <span>Total de la estancia</span>
          <strong>{moneda(total)}</strong>
        </div>

        <div className="payment-summary-row">
          <span>Saldo pendiente</span>
          <strong>{moneda(saldoPendiente)}</strong>
        </div>

        <hr />

        <div className="payment-summary-amount">
          <span>Pago ahora</span>
          <strong>{moneda(importePagar)}</strong>
        </div>

      </div>

      {onPay && (
        <CButton
          type="button"
          color="primary"
          className="checkout-pay-button w-100 mt-3"
          disabled={
            disabled ||
            loading ||
            !Number.isFinite(total) ||
            total <= 0
          }
          onClick={() =>
            onPay({
              modalidad: esAnticipo ? 'anticipo' : 'completo',
              importePagar,
              saldoPendiente,
            })
          }
        >
          {loading
            ? 'Procesando...'
            : 'Revisar reservación'}

          <CIcon icon={cilArrowRight} className="ms-2" />
        </CButton>
      )}

      <p className="payment-summary-note">
        No se realizará ningún cobro hasta confirmar
        la reservación.
      </p>

    </div>
  )
}

export default PaymentSummary