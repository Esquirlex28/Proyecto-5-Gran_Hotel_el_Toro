import React, { useId } from 'react'
import { CFormCheck, CButton, CBadge } from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilCreditCard, cilArrowRight, cilTag } from '@coreui/icons'
import { formatearMoneda } from '../../../utils/formatos'

const PaymentSummary = ({
  total = 0,
  descuento = 0,
  aplicaDescuento = null,
  detalleDescuento = '',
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

  // TOTAL YA CON EL DESCUENTO APLICADO
  const totalFinal = Math.max(Math.round((total - descuento) * 100) / 100, 0)

  const anticipo =
    Math.round(totalFinal * porcentajeAnticipo) / 100

  const esAnticipo =
    anticipoDisponible && modalidad === 'anticipo'

  const importePagar = esAnticipo ? anticipo : totalFinal

  const saldoPendiente =
    Math.round((totalFinal - importePagar) * 100) / 100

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

        <strong>{formatearMoneda(totalFinal)}</strong>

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

          <strong>{formatearMoneda(anticipo)}</strong>

        </div>
      )}

      {/* DESCUENTO DE LEY: se calcula solo, el cliente no ingresa nada */}

      {aplicaDescuento !== null && (
        <div className="payment-option mt-3">
          <span>
            <CIcon icon={cilTag} className="me-1" />
            Descuento de ley (tercera edad)
            {detalleDescuento && (
              <small className="d-block text-body-secondary">{detalleDescuento}</small>
            )}
          </span>

          <CBadge color={aplicaDescuento ? 'success' : 'secondary'}>
            {aplicaDescuento ? 'Aplica: Sí' : 'Aplica: No'}
          </CBadge>
        </div>
      )}

      <div className="payment-breakdown">

        <div className="payment-summary-row">
          <span>Total de la estancia</span>
          <strong>{formatearMoneda(total)}</strong>
        </div>

        {descuento > 0 && (
          <div className="payment-summary-row">
            <span>Descuento</span>
            <strong className="text-success">-{formatearMoneda(descuento)}</strong>
          </div>
        )}

        <div className="payment-summary-row">
          <span>Saldo pendiente</span>
          <strong>{formatearMoneda(saldoPendiente)}</strong>
        </div>

        <hr />

        <div className="payment-summary-amount">
          <span>Pago ahora</span>
          <strong>{formatearMoneda(importePagar)}</strong>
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
            !Number.isFinite(totalFinal) ||
            totalFinal <= 0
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