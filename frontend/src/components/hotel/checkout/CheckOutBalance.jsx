import React from 'react'
import HotelCard from '../HotelCard'
import HotelBadge from '../HotelBadge'

const moneda = (valor) =>
  Number(valor || 0).toLocaleString('es-HN', {
    style: 'currency',
    currency: 'HNL',
  })

export const calcularSaldo = ({
  subtotal = 0,
  descuentos = 0,
  isv = 0,
  turismo = 0,
  anticipo = 0,
  pagos = 0,
} = {}) => {
  const total =
    Number(subtotal) -
    Number(descuentos) +
    Number(isv) +
    Number(turismo)

  return Math.round(
    (total - Number(anticipo) - Number(pagos)) * 100,
  ) / 100
}

const CheckOutBalance = ({
  subtotal = 0,
  descuentos = 0,
  isv = 0,
  turismo = 0,
  anticipo = 0,
  pagos = 0,
}) => {
  const saldo = calcularSaldo({
    subtotal,
    descuentos,
    isv,
    turismo,
    anticipo,
    pagos,
  })

  const filas = [
    ['Subtotal', subtotal],
    ['Descuentos', -Number(descuentos)],
    ['ISV', isv],
    ['Impuesto de turismo', turismo],
    ['Anticipo', -Number(anticipo)],
    ['Pagos adicionales', -Number(pagos)],
  ]

  return (
    <HotelCard title="Saldo de la estancia">
      {filas.map(([label, valor]) => (
        <div
          key={label}
          className="d-flex justify-content-between mb-2"
        >
          <span>{label}</span>
          <strong>{moneda(valor)}</strong>
        </div>
      ))}

      <hr />

      <div className="d-flex justify-content-between align-items-center">
        <strong>
          {saldo < 0 ? 'Saldo a favor' : 'Saldo pendiente'}
        </strong>

        <h5 className="mb-0">
          {moneda(Math.abs(saldo))}
        </h5>
      </div>

      <div className="mt-3">
        <HotelBadge
          color={saldo === 0 ? 'success' : 'warning'}
        >
          {saldo === 0
            ? 'Cuenta liquidada'
            : saldo < 0
              ? 'Reembolso pendiente'
              : 'Pago pendiente'}
        </HotelBadge>
      </div>
    </HotelCard>
  )
}

export default CheckOutBalance