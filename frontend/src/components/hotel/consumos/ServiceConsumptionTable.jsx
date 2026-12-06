import React from 'react'
import HotelTable from '../HotelTable'
import HotelBadge from '../HotelBadge'
import HotelButton from '../HotelButton'
import { formatearMoneda } from '../../../utils/formatos'

const ServiceConsumptionTable = ({
  consumos = [],
  loading = false,
  onView,
  onDelete,
}) => {
  const columns = [
    {
      key: 'nombre',
      label: 'Servicio',
    },
    {
      key: 'fecha',
      label: 'Fecha',
    },
    {
      key: 'cantidad',
      label: 'Cantidad',
    },
    {
      key: 'precioUnitario',
      label: 'Precio',
      render: (item) => formatearMoneda(item.precioUnitario),
    },
    {
      key: 'total',
      label: 'Total',
      render: (item) => formatearMoneda(item.total),
    },
    {
      key: 'estado',
      label: 'Estado',
      render: (item) => (
        <HotelBadge
          color={Number(item.estado) === 2 ? 'success' : 'warning'}
        >
          {Number(item.estado) === 2
            ? 'Facturado'
            : 'Pendiente'}
        </HotelBadge>
      ),
    },
    {
      key: 'acciones',
      label: 'Acciones',
      render: (item) => (
        <div className="d-flex flex-wrap gap-2">
          {onView && (
            <HotelButton
              size="sm"
              variant="outline"
              onClick={() => onView(item)}
            >
              Ver
            </HotelButton>
          )}

          {onDelete && Number(item.estado) === 1 && (
            <HotelButton
              size="sm"
              color="danger"
              variant="outline"
              onClick={() => onDelete(item)}
            >
              Eliminar
            </HotelButton>
          )}
        </div>
      ),
    },
  ]

  return (
    <HotelTable
      columns={columns}
      data={consumos}
      rowKey="id"
      loading={loading}
      emptyMessage="No hay consumos registrados."
    />
  )
}

export default ServiceConsumptionTable