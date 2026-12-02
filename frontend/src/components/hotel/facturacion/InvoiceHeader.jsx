import React from 'react'

const InvoiceHeader = ({
  empresa = {},
  factura = {},
}) => {
  return (
    <div className="text-center border-bottom pb-3 mb-3">
      {empresa.logo && (
        <img
          src={empresa.logo}
          alt="Logo del hotel"
          style={{ maxWidth: 120, maxHeight: 100 }}
        />
      )}

      <h3 className="mt-2">
        {empresa.nombre || 'Gran Hotel El Toro'}
      </h3>

      <div>{empresa.direccion}</div>
      <div>{empresa.telefono}</div>
      <div>RTN: {empresa.rtn || 'No indicado'}</div>

      <hr />

      <h5>Factura</h5>

      <strong>
        {factura.numero || 'Sin número asignado'}
      </strong>

      <div>Fecha de emisión: {factura.fecha}</div>

      <div className="small mt-3">
        <div>CAI: {factura.cai || 'No asignado'}</div>

        <div>
          Rango autorizado: {factura.rangoInicial}
          {' - '}
          {factura.rangoFinal}
        </div>

        <div>
          Fecha límite de emisión: {factura.fechaLimite}
        </div>
      </div>
    </div>
  )
}

export default InvoiceHeader