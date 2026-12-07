import React from 'react'
import HotelTable from '../HotelTable'
import { formatearMoneda } from '../../../utils/formatos'

const InvoiceDetails = ({ detalles = [] }) => {
  const columnasImpuesto = detalles.some((item) => item.impuesto !== undefined)
    ? [
        {
          key: 'impuesto',
          label: 'Impuesto',
          render: (item) => `${formatearMoneda(item.impuesto)} (${Number(item.porcentaje)}%)`,
        },
      ]
    : [
        {
          key: 'isv',
          label: 'ISV',
          render: (item) => formatearMoneda(item.isv),
        },
        {
          key: 'turismo',
          label: 'Turismo',
          render: (item) => formatearMoneda(item.turismo),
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
      render: (item) => formatearMoneda(item.precioUnitario),
    },
    {
      key: 'descuentos',
      label: 'Descuento',
      render: (item) => formatearMoneda(item.descuentos),
    },
    ...columnasImpuesto,
    {
      key: 'total',
      label: 'Total',
      render: (item) => formatearMoneda(item.total),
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