import React from 'react'
import HotelCard from '../HotelCard'
import HotelButton from '../HotelButton'
import HotelBadge from '../HotelBadge'

const moneda = (valor) =>
  Number(valor || 0).toLocaleString('es-HN', {
    style: 'currency',
    currency: 'HNL',
  })

const PaymentReceipt = ({
  comprobante,
  pagos = [],
  onPrint,
  borrador = true,
}) => {
  if (!comprobante) return null

  const total = pagos.reduce(
    (suma, item) => suma + Number(item.monto || 0),
    0,
  )

  return (
    <HotelCard>
      <div className="text-center">
        <h4>Gran Hotel El Toro</h4>
        <h5>Comprobante de pago</h5>

        <HotelBadge color={borrador ? 'warning' : 'success'}>
          {borrador ? 'Demostración' : 'Pago registrado'}
        </HotelBadge>
      </div>

      <hr />

      <p>Comprobante: {comprobante.numero}</p>
      <p>Factura: {comprobante.factura}</p>
      <p>Huésped: {comprobante.huesped}</p>
      <p>Fecha: {comprobante.fecha}</p>

      <hr />

      {pagos.map((item) => (
        <div
          key={item.id}
          className="d-flex justify-content-between mb-2"
        >
          <span>{item.metodo}</span>
          <strong>{moneda(item.monto)}</strong>
        </div>
      ))}

      <hr />

      <div className="d-flex justify-content-between">
        <strong>Total pagado</strong>
        <h5>{moneda(total)}</h5>
      </div>

      <p className="text-center mt-4">
        Gracias por su visita.
      </p>

      {onPrint && (
        <HotelButton
          type="button"
          className="w-100"
          onClick={() => onPrint(comprobante)}
        >
          Imprimir comprobante
        </HotelButton>
      )}
    </HotelCard>
  )
}

export default PaymentReceipt