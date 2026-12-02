import React from 'react'
import HotelCard from '../HotelCard'

const moneda = (valor) =>
  Number(valor || 0).toLocaleString('es-HN', {
    style: 'currency',
    currency: 'HNL',
  })

const ServiceConsumptionSummary = ({
  consumos = [],
}) => {
  const pendientes = consumos.filter(
    (item) => Number(item.estado) === 1,
  )

  const facturados = consumos.filter(
    (item) => Number(item.estado) === 2,
  )

  const sumar = (lista) =>
    lista.reduce(
      (suma, item) => suma + Number(item.total || 0),
      0,
    )

  return (
    <HotelCard title="Resumen de consumos">
      <p>
        Registros pendientes: {pendientes.length}
      </p>

      <p>
        Registros facturados: {facturados.length}
      </p>

      <hr />

      <div className="d-flex justify-content-between mb-2">
        <span>Total pendiente</span>
        <strong>{moneda(sumar(pendientes))}</strong>
      </div>

      <div className="d-flex justify-content-between mb-2">
        <span>Total facturado</span>
        <strong>{moneda(sumar(facturados))}</strong>
      </div>

      <hr />

      <div className="d-flex justify-content-between">
        <strong>Total consumido</strong>
        <strong>{moneda(sumar(consumos))}</strong>
      </div>
    </HotelCard>
  )
}

export default ServiceConsumptionSummary