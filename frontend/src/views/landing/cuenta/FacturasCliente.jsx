import React, { useEffect, useState } from 'react'

import { HotelCard, HotelTable, HotelBadge, HotelLoader } from '../../../components/hotel'

import { getFacturas } from '../../../service/api'

import { formatearFecha, formatearMoneda } from '../../../utils/formatos'

// COLUMNAS DE LA TABLA

const columnas = [
  {
    key: 'Numero_Factura',
    label: 'Número',
    render: (f) => <strong>{f.Numero_Factura}</strong>,
  },
  {
    key: 'Fecha_Emision',
    label: 'Fecha',
    render: (f) => formatearFecha(f.Fecha_Emision),
  },
  {
    key: 'Numero_Habitacion',
    label: 'Habitación',
    render: (f) => `#${f.Numero_Habitacion}`,
  },
  {
    key: 'Total',
    label: 'Total',
    render: (f) => <strong>{formatearMoneda(f.Total)}</strong>,
  },
  {
    key: 'Estado',
    label: 'Estado',
    render: (f) =>
      Number(f.Saldo_Pagar) - Number(f.Total_Pagado) > 0 ? (
        <HotelBadge color="warning">Pendiente</HotelBadge>
      ) : (
        <HotelBadge color="success">Pagada</HotelBadge>
      ),
  },
]

const FacturasCliente = ({ idHuesped }) => {
  const [facturas, setFacturas] = useState([])
  const [cargando, setCargando] = useState(true)
  const [disponible, setDisponible] = useState(true)

  // OBTENER LAS FACTURAS Y DEJAR SOLO LAS DEL CLIENTE

  useEffect(() => {
    getFacturas()
      .then((res) => {
        if (!res.ok || !res.datos.every((f) => 'ID_Huesped' in f)) {
          setDisponible(false)
          return
        }
        setFacturas(res.datos.filter((f) => f.ID_Huesped === idHuesped))
      })
      .catch(() => setDisponible(false))
      .finally(() => setCargando(false))
  }, [idHuesped])

  if (!disponible) return null

  return (
    <HotelCard title="Mis facturas" subtitle="Facturas de sus estancias en el hotel">
      {cargando ? (
        <HotelLoader message="Cargando facturas..." />
      ) : (
        <HotelTable
          columns={columnas}
          data={facturas}
          rowKey="ID_Factura"
          emptyMessage="Todavía no tiene facturas."
        />
      )}
    </HotelCard>
  )
}

export default FacturasCliente
