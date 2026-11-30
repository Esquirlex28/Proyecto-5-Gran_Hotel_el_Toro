import React from 'react'
import HotelCard from '../HotelCard'
import HotelTable from '../HotelTable'

const moneda = (valor) =>
  Number(valor || 0).toLocaleString('es-HN', {
    style: 'currency',
    currency: 'HNL',
  })

const CheckOutCharges = ({ cargos = [] }) => {
  const columns = [
    {
      key: 'concepto',
      label: 'Concepto',
    },
    {
      key: 'cantidad',
      label: 'Cantidad',
    },
    {
      key: 'precioUnitario',
      label: 'Precio unitario',
      render: (item) => moneda(item.precioUnitario),
    },
    {
      key: 'total',
      label: 'Total',
      render: (item) => moneda(item.total),
    },
  ]

  const total = cargos.reduce(
    (suma, item) => suma + Number(item.total || 0),
    0,
  )

  return (
    <HotelCard title="Cargos de la estancia">
      <HotelTable
        columns={columns}
        data={cargos}
        rowKey="id"
        emptyMessage="No hay cargos registrados."
      />

      <div className="d-flex justify-content-between mt-3 border-top pt-3">
        <strong>Total de cargos</strong>
        <strong>{moneda(total)}</strong>
      </div>
    </HotelCard>
  )
}

export default CheckOutCharges