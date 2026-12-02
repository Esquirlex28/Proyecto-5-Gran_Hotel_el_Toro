import React from 'react'
import HotelTable from '../HotelTable'

const moneda = (valor) =>
  Number(valor || 0).toLocaleString('es-HN', {
    style: 'currency',
    currency: 'HNL',
  })

const InvoiceDetails = ({ detalles = [] }) => {
  const columnasImpuesto = detalles.some((item) => item.impuesto !== undefined)
    ? [
        {
          key: 'impuesto',
          label: 'Impuesto',
          render: (item) => `${moneda(item.impuesto)} (${Number(item.porcentaje)}%)`,
        },
      ]
    : [
        {
          key: 'isv',
          label: 'ISV',
          render: (item) => moneda(item.isv),
        },
        {
          key: 'turismo',
          label: 'Turismo',
          render: (item) => moneda(item.turismo),
        },
      ]

  const columns = [
    {
      key: 'descripcion',
      label: 'Descripción',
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
      key: 'descuentos',
      label: 'Descuento',
      render: (item) => moneda(item.descuentos),
    },
    ...columnasImpuesto,
    {
      key: 'total',
      label: 'Total',
      render: (item) => moneda(item.total),
    },
  ]

  return (
    <HotelTable
      columns={columns}
      data={detalles}
      rowKey="id"
      emptyMessage="No hay conceptos registrados."
    />
  )
}

export default InvoiceDetails