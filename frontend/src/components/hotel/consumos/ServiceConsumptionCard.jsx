import React from 'react'
import HotelCard from '../HotelCard'
import HotelBadge from '../HotelBadge'
import HotelButton from '../HotelButton'

const moneda = (valor) =>
  Number(valor || 0).toLocaleString('es-HN', {
    style: 'currency',
    currency: 'HNL',
  })

const ServiceConsumptionCard = ({
  consumo,
  onView,
  onDelete,
}) => {
  if (!consumo) return null

  const facturado = Number(consumo.estado) === 2

  return (
    <HotelCard
      title={consumo.nombre}
      subtitle={consumo.fecha}
      className="h-100"
    >
      <HotelBadge
        color={facturado ? 'success' : 'warning'}
      >
        {facturado ? 'Facturado' : 'Pendiente'}
      </HotelBadge>

      <div className="mt-3">
        <p>Cantidad: {consumo.cantidad}</p>

        <p>
          Precio unitario: {moneda(consumo.precioUnitario)}
        </p>

        <h5>Total: {moneda(consumo.total)}</h5>
      </div>

      <div className="d-flex flex-wrap gap-2">
        {onView && (
          <HotelButton
            variant="outline"
            size="sm"
            onClick={() => onView(consumo)}
          >
            Ver detalles
          </HotelButton>
        )}

        {onDelete && !facturado && (
          <HotelButton
            color="danger"
            variant="outline"
            size="sm"
            onClick={() => onDelete(consumo)}
          >
            Eliminar
          </HotelButton>
        )}
      </div>
    </HotelCard>
  )
}

export default ServiceConsumptionCard