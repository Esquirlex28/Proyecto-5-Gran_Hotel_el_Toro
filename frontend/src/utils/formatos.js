// FORMATOS QUE SE USAN EN TODAS LAS PANTALLAS

// 1500 -> "L 1,500.00"
export const formatearMoneda = (monto) =>
  Number(monto || 0).toLocaleString('es-HN', { style: 'currency', currency: 'HNL' })

// "2026-12-05T00:00:00.000Z" -> "05/12/2026"
export const formatearFecha = (fecha) => {
  if (!fecha) return '—'
  const [anio, mes, dia] = String(fecha).slice(0, 10).split('-')
  return `${dia}/${mes}/${anio}`
}

// Fecha con hora, por ejemplo "5/12/26, 14:30"
export const formatearFechaHora = (fecha) =>
  fecha ? new Date(fecha).toLocaleString('es-HN', { dateStyle: 'short', timeStyle: 'short' }) : '—'
