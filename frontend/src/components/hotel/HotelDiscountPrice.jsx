
import React from 'react'
import './HotelDiscountPrice.scss'

const moneda = (valor) =>
  new Intl.NumberFormat('es-HN', {
    style: 'currency',
    currency: 'HNL',
  }).format(valor)

const precioValido = (valor) =>
  valor != null &&
  String(valor).trim() !== '' &&
  Number.isFinite(Number(valor)) &&
  Number(valor) >= 0

const HotelDiscountPrice = ({
  precioAnterior,
  precioActual,
  temporada = '',
  etiqueta = '',
  mostrarPorcentaje = true,
  mostrarAhorro = true,
  className = '',
}) => {
  if (!precioValido(precioActual)) {
    return (
      <span className="text-body-secondary">
        Precio no disponible
      </span>
    )
  }

  const anterior = Number(precioAnterior)
  const actual = Number(precioActual)

  const tieneDescuento =
    precioValido(precioAnterior) &&
    anterior > 0 &&
    actual < anterior

  const ahorro = tieneDescuento
    ? anterior - actual
    : 0

  const porcentaje = tieneDescuento
    ? Math.round((ahorro / anterior) * 10000) / 100
    : 0

  return (
    <div
      className={`hotel-discount-price ${className}`}
    >

      {temporada && (
        <span className="discount-price-season">
          {temporada}
        </span>
      )}

      {etiqueta && (
        <span className="discount-price-label">
          {etiqueta}
        </span>
      )}

      {tieneDescuento && (
        <div className="discount-price-header">

          <del className="discount-price-old">
            {moneda(anterior)}
          </del>

          {mostrarPorcentaje && porcentaje > 0 && (
            <span className="discount-price-badge">
              -{porcentaje}%
            </span>
          )}

        </div>
      )}

      <strong className="discount-price-current">
        {moneda(actual)}
      </strong>

      {tieneDescuento && mostrarAhorro && (
        <span className="discount-price-saving">
          Ahorras {moneda(ahorro)}
        </span>
      )}

    </div>
  )
}

export default HotelDiscountPrice
