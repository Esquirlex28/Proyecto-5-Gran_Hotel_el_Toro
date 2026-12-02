import React from 'react'
import HotelCard from '../HotelCard'
import HotelCheckbox from '../HotelCheckbox'
import HotelAlert from '../HotelAlert'
import HotelButton from '../HotelButton'

const CheckOutSummary = ({
  estancia,
  saldo = null,
  facturaEmitida = false,
  verificaciones = {},
  onChange,
  onConfirm,
  loading = false,
}) => {
  if (!estancia) return null

  const cuentaLiquidada =
    typeof saldo === 'number' &&
    Number.isFinite(saldo) &&
    Math.round(saldo * 100) === 0

  const permitido =
    !estancia.fechaSalida &&
    cuentaLiquidada &&
    facturaEmitida &&
    verificaciones.llaveDevuelta &&
    verificaciones.consumosRevisados

  return (
    <HotelCard title="Confirmar Check-out">
      <p>Huésped: {estancia.huesped}</p>
      <p>Habitación: {estancia.habitacion}</p>

      <HotelCheckbox
        label="Llave o tarjeta devuelta"
        checked={Boolean(verificaciones.llaveDevuelta)}
        onChange={(e) =>
          onChange?.({
            ...verificaciones,
            llaveDevuelta: e.target.checked,
          })
        }
      />

      <HotelCheckbox
        label="Consumos y minibar revisados"
        checked={Boolean(verificaciones.consumosRevisados)}
        onChange={(e) =>
          onChange?.({
            ...verificaciones,
            consumosRevisados: e.target.checked,
          })
        }
      />

      {!cuentaLiquidada && (
        <HotelAlert color="warning">
          Debe liquidar la cuenta antes de finalizar.
        </HotelAlert>
      )}

      {!facturaEmitida && (
        <HotelAlert color="info">
          Falta emitir la factura.
        </HotelAlert>
      )}

      <HotelButton
        type="button"
        className="w-100 mt-3"
        disabled={!permitido || loading}
        loading={loading}
        onClick={() => onConfirm?.(estancia)}
      >
        Finalizar estancia
      </HotelButton>
    </HotelCard>
  )
}

export default CheckOutSummary