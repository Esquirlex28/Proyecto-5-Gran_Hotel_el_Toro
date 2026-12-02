import React from 'react'

const moneda = (valor) =>
  Number(valor || 0).toLocaleString('es-HN', {
    style: 'currency',
    currency: 'HNL',
  })

const InvoiceTotals = ({
  subtotal = 0,
  descuentos = 0,
  exento = 0,
  gravado = 0,
  isv = 0,
  turismo = 0,
  impuestos,
  total = 0,
}) => {
  const filasImpuesto =
    impuestos !== undefined
      ? [['Impuestos', impuestos]]
      : [
          ['Impuesto sobre ventas', isv],
          ['Impuesto de turismo', turismo],
        ]

  const filas = [
    ['Subtotal', subtotal],
    ['Descuentos', descuentos],
    ['Importe exento', exento],
    ['Importe gravado', gravado],
    ...filasImpuesto,
  ]

  return (
    <div className="border rounded p-3 mt-3">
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
        <h5 className="mb-0">Total a pagar</h5>
        <h5 className="mb-0">{moneda(total)}</h5>
      </div>
    </div>
  )
}

export default InvoiceTotals