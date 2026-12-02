import React from 'react'
import HotelButton from '../HotelButton'

const InvoiceActions = ({
  factura,
  onView,
  onPrint,
  onDownload,
  loading = false,
}) => {
  return (
    <div className="d-flex flex-wrap gap-2">
      {onView && (
        <HotelButton
          type="button"
          variant="outline"
          disabled={!factura || loading}
          onClick={() => onView(factura)}
        >
          Vista previa
        </HotelButton>
      )}

      {onPrint && (
        <HotelButton
          type="button"
          color="secondary"
          disabled={!factura || loading}
          onClick={() => onPrint(factura)}
        >
          Imprimir
        </HotelButton>
      )}

      {onDownload && (
        <HotelButton
          type="button"
          disabled={!factura || loading}
          loading={loading}
          onClick={() => onDownload(factura)}
        >
          Descargar PDF
        </HotelButton>
      )}
    </div>
  )
}

export default InvoiceActions