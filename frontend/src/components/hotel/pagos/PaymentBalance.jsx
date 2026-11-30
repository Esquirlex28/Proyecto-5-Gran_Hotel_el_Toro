import React from 'react'
import HotelCard from '../HotelCard'
import HotelBadge from '../HotelBadge'

const moneda = (valor) =>
  Number(valor || 0).toLocaleString('es-HN', {
    style: 'currency',
    currency: 'HNL',
  })

const PaymentBalance = ({
  total = 0,
  pagado = 0,
  montoAplicado = 0,
  montoRecibido = 0,
  efectivo = false,
}) => {
  const saldo =
    Math.round(
      (Number(total) - Number(pagado)) * 100,
    ) / 100

  const cambio = efectivo
    ? Math.max(
        0,
        Math.round(
          (Number(montoRecibido) -
            Number(montoAplicado)) * 100,
        ) / 100,
      )
    : 0

  return (
    <HotelCard title="Balance del pago">
      <div className="d-flex justify-content-between mb-2">
        <span>Total de factura</span>
        <strong>{moneda(total)}</strong>
      </div>

      <div className="d-flex justify-content-between mb-2">
        <span>Total pagado</span>
        <strong>{moneda(pagado)}</strong>
      </div>

      <hr />

      <div className="d-flex justify-content-between">
        <strong>
          {saldo < 0 ? 'Saldo a favor' : 'Saldo pendiente'}
        </strong>

        <h5>{moneda(Math.abs(saldo))}</h5>
      </div>

      {efectivo && (
        <>
          <div className="d-flex justify-content-between">
            <span>Efectivo recibido</span>
            <strong>{moneda(montoRecibido)}</strong>
          </div>

          <div className="d-flex justify-content-between">
            <span>Cambio a devolver</span>
            <strong>{moneda(cambio)}</strong>
          </div>
        </>
      )}

      <div className="mt-3">
        <HotelBadge color={saldo === 0 ? 'success' : 'warning'}>
          {saldo === 0
            ? 'Pagado'
            : saldo < 0
              ? 'Revisar saldo a favor'
              : 'Pendiente'}
        </HotelBadge>
      </div>
    </HotelCard>
  )
}

export default PaymentBalance