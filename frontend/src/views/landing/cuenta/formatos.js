export const formatearFecha = (fecha) => (fecha ? String(fecha).split('T')[0] : '—')

export const formatearMoneda = (monto) =>
  Number(monto || 0).toLocaleString('es-HN', { style: 'currency', currency: 'HNL' })
