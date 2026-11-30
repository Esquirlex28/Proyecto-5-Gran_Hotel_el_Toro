import React from 'react'
import HotelCard from '../HotelCard'
import HotelAlert from '../HotelAlert'

import InvoiceHeader from './InvoiceHeader'
import InvoiceCustomer from './InvoiceCustomer'
import InvoiceDetails from './InvoiceDetails'
import InvoiceTotals from './InvoiceTotals'

const InvoicePreview = ({
  empresa,
  factura,
  cliente,
  detalles = [],
  totales = {},
  borrador = true,
}) => {
  return (
    <HotelCard className="invoice-preview">
      {borrador && (
        <HotelAlert color="warning">
          Vista previa. Documento sin validez fiscal.
        </HotelAlert>
      )}

      <InvoiceHeader
        empresa={empresa}
        factura={factura}
      />

      <InvoiceCustomer cliente={cliente} />

      <InvoiceDetails detalles={detalles} />

      <InvoiceTotals {...totales} />

      <div className="text-center mt-4">
        Gracias por preferirnos.
      </div>
    </HotelCard>
  )
}

export default InvoicePreview