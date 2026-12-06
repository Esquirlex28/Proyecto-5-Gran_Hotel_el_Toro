import React, { useEffect, useState } from 'react'

import { HotelCard, HotelTable, HotelLoader } from '../../../components/hotel'
import ReservationStatus from '../../../components/hotel/reservaciones/ReservationStatus'

import { getReservacionesHuesped } from '../../../service/api'

import { formatearFecha, formatearMoneda } from '../../../utils/formatos'

// COLUMNAS DE LA TABLA

const columnas = [
  {
    key: 'Codigo_Reservacion',
    label: 'Código',
    render: (r) => <strong className="text-nowrap">{r.Codigo_Reservacion}</strong>,
  },
  {
    key: 'Fecha_Entrada_Esperada',
    label: 'Llegada',
    render: (r) => <span className="text-nowrap">{formatearFecha(r.Fecha_Entrada_Esperada)}</span>,
  },
  {
    key: 'Fecha_Salida_Esperada',
    label: 'Salida',
    render: (r) => <span className="text-nowrap">{formatearFecha(r.Fecha_Salida_Esperada)}</span>,
  },
  {
    key: 'Habitaciones',
    label: 'Habitaciones',
    render: (r) => r.Habitaciones.join(', '),
  },
  {
    key: 'Monto_Anticipo',
    label: 'Anticipo',
    render: (r) => formatearMoneda(r.Monto_Anticipo),
  },
  {
    key: 'Estado',
    label: 'Estado',
    render: (r) => <ReservationStatus estado={Number(r.Estado)} />,
  },
]

const ReservacionesCliente = ({ idHuesped }) => {
  const [reservaciones, setReservaciones] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  // OBTENER LAS RESERVACIONES DEL CLIENTE

  useEffect(() => {
    getReservacionesHuesped(idHuesped)
      .then((res) => {
        if (!res.ok) {
          setError(res.mensaje)
          return
        }

        const agrupadas = []

        res.datos.forEach((fila) => {
          const existente = agrupadas.find((r) => r.ID_Reservacion === fila.ID_Reservacion)

          if (existente) {
            existente.Habitaciones.push(`#${fila.Numero_Habitacion} ${fila.Nombre_Tipo}`)
          } else {
            agrupadas.push({
              ...fila,
              Habitaciones: [`#${fila.Numero_Habitacion} ${fila.Nombre_Tipo}`],
            })
          }
        })

        agrupadas.sort((a, b) =>
          String(b.Fecha_Entrada_Esperada).localeCompare(a.Fecha_Entrada_Esperada),
        )
        setReservaciones(agrupadas)
      })
      .catch(() => setError('No fue posible conectar con el servidor.'))
      .finally(() => setCargando(false))
  }, [idHuesped])

  return (
    <HotelCard title="Mis reservaciones" subtitle="Reservaciones hechas a su nombre">
      {cargando ? (
        <HotelLoader message="Cargando reservaciones..." />
      ) : error ? (
        <p className="text-body-secondary mb-0">{error}</p>
      ) : (
        <HotelTable
          columns={columnas}
          data={reservaciones}
          rowKey="ID_Reservacion"
          emptyMessage="Todavía no tiene reservaciones."
        />
      )}
    </HotelCard>
  )
}

export default ReservacionesCliente
