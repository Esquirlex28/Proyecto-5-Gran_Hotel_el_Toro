import React from 'react'
import HotelCard from '../HotelCard'
import HotelTable from '../HotelTable'
import HotelButton from '../HotelButton'

const moneda = (valor) =>
  Number(valor || 0).toLocaleString('es-HN', {
    style: 'currency',
    currency: 'HNL',
  })

const PaymentBreakdown = ({
  pagos = [],
  onRemove,
}) => {
  const columns = [
    {
      key: 'metodo',
      label: 'Método',
    },
    {
      key: 'referencia',
      label: 'Referencia',
      render: (item) => item.referencia || '—',
    },
    {
      key: 'monto',
      label: 'Monto',
      render: (item) => moneda(item.monto),
    },
    {
      key: 'recibido',
      label: 'Efectivo recibido',
      render: (item) =>
        item.recibido == null ? '—' : moneda(item.recibido),
    },
    {
      key: 'cambio',
      label: 'Cambio',
      render: (item) =>
        item.cambio == null ? '—' : moneda(item.cambio),
    },
    ...(onRemove
      ? [{
          key: 'acciones',
          label: 'Acciones',
          render: (item) => (
            <HotelButton
              type="button"
              size="sm"
              color="danger"
              variant="outline"
              disabled={Boolean(item.confirmado)}
              onClick={() => onRemove(item)}
            >
              Quitar
            </HotelButton>
          ),
        }]
      : []),
  ]

  const total = pagos.reduce(
    (suma, item) => suma + Number(item.monto || 0),
    0,
  )

  return (
    <HotelCard title="Distribución del pago">
      <HotelTable
        columns={columns}
        data={pagos}
        rowKey="id"
        emptyMessage="No hay pagos agregados."
      />

      <div className="d-flex justify-content-between mt-3">
        <strong>Total aplicado</strong>
        <strong>{moneda(total)}</strong>
      </div>
    </HotelCard>
  )
}

export default PaymentBreakdown