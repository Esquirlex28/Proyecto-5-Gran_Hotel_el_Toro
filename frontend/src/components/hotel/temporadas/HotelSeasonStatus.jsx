
import React from 'react'
import { CBadge } from '@coreui/react'

export const obtenerFechaLocal = () => {
  const fecha = new Date()

  const anio = fecha.getFullYear()
  const mes = String(fecha.getMonth() + 1)
    .padStart(2, '0')
  const dia = String(fecha.getDate())
    .padStart(2, '0')

  return `${anio}-${mes}-${dia}`
}

export const obtenerEstadoTemporada = (
  temporada = {},
  fechaReferencia = obtenerFechaLocal()
) => {
  const { fechaInicio, fechaFin, activo } =
    temporada

  if (!activo) {
    return {
      nombre: 'Desactivada',
      color: 'danger',
    }
  }

  if (
    !fechaInicio ||
    !fechaFin ||
    fechaFin < fechaInicio
  ) {
    return {
      nombre: 'Sin configurar',
      color: 'warning',
    }
  }

  if (fechaReferencia < fechaInicio) {
    return {
      nombre: 'Programada',
      color: 'info',
    }
  }

  if (fechaReferencia > fechaFin) {
    return {
      nombre: 'Finalizada',
      color: 'secondary',
    }
  }

  return {
    nombre: 'Vigente',
    color: 'success',
  }
}

const HotelSeasonStatus = ({
  fechaInicio,
  fechaFin,
  activo = true,
  fechaReferencia = obtenerFechaLocal(),
}) => {
  const estado = obtenerEstadoTemporada(
    {
      fechaInicio,
      fechaFin,
      activo,
    },
    fechaReferencia
  )

  return (
    <CBadge
      color={estado.color}
      shape="rounded-pill"
    >
      {estado.nombre}
    </CBadge>
  )
}

export default HotelSeasonStatus
