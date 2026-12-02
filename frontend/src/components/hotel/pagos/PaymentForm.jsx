import React, { useState } from 'react'
import { CRow, CCol } from '@coreui/react'

import HotelCard from '../HotelCard'
import HotelInput from '../HotelInput'
import HotelButton from '../HotelButton'
import HotelAlert from '../HotelAlert'
import HotelSelect from '../HotelSelect'

import PaymentMethodSelector from './PaymentMethodSelector'

const PaymentForm = ({
  metodos = [],
  tarjetas = [],
  saldoPendiente = 0,
  onSubmit,
  loading = false,
}) => {
  const [metodoId, setMetodoId] = useState('')
  const [monto, setMonto] = useState('')
  const [recibido, setRecibido] = useState('')
  const [referencia, setReferencia] = useState('')
  const [tarjetaId, setTarjetaId] = useState('')
  const [error, setError] = useState('')

  const metodo = metodos.find(
    (item) =>
      String(item.id) === metodoId &&
      Number(item.estado ?? 1) === 1,
  )

  const efectivo = metodo?.tipo === 'EFECTIVO'

  const conTarjeta = Boolean(metodo?.tipoTarjeta)
  const tarjetasMetodo = conTarjeta ? tarjetas.filter((t) => t.tipo === metodo.tipoTarjeta) : []
  const tarjeta = tarjetasMetodo.find((t) => String(t.id) === tarjetaId)

  const cambio = efectivo
    ? Math.max(
        0,
        Math.round(
          (Number(recibido) - Number(monto)) * 100,
        ) / 100,
      )
    : 0

  const enviar = (e) => {
    e.preventDefault()

    const valor = Number(monto)
    const efectivoRecibido = Number(recibido)

    if (
      !metodo ||
      !Number.isFinite(valor) ||
      valor <= 0 ||
      Math.round(valor * 100) >
        Math.round(Number(saldoPendiente) * 100)
    ) {
      setError('El importe o método de pago no es válido.')
      return
    }

    if (
      efectivo &&
      (!Number.isFinite(efectivoRecibido) ||
        efectivoRecibido < valor)
    ) {
      setError('El efectivo recibido es insuficiente.')
      return
    }

    if (metodo.requiereReferencia && !referencia.trim()) {
      setError('Ingrese la referencia de pago.')
      return
    }

    setError('')

    onSubmit?.({
      metodoId: metodo.id,
      metodo: tarjeta
        ? `${metodo.nombre} (${tarjeta.etiqueta})`
        : conTarjeta
          ? `${metodo.nombre} (terminal POS)`
          : metodo.nombre,
      monto: Math.round(valor * 100) / 100,
      recibido: efectivo ? efectivoRecibido : null,
      cambio: efectivo ? cambio : null,
      referencia: efectivo ? null : referencia.trim() || null,
      idTarjeta: tarjeta ? tarjeta.id : null,
      esTarjeta: conTarjeta,
    })
  }

  return (
    <HotelCard title="Registrar pago">
      <form onSubmit={enviar}>
        {error && (
          <HotelAlert color="danger">{error}</HotelAlert>
        )}

        <CRow className="g-3">
          <CCol md={6}>
            <PaymentMethodSelector
              metodos={metodos}
              value={metodoId}
              onChange={(valor) => {
                setMetodoId(valor)
                setRecibido('')
                setReferencia('')
                setTarjetaId('')
                setError('')
              }}
            />
          </CCol>

          <CCol md={6}>
            <HotelInput
              label="Monto a pagar (L)"
              type="number"
              min="0.01"
              max={saldoPendiente}
              step="0.01"
              value={monto}
              onChange={(e) => setMonto(e.target.value)}
              required
            />
          </CCol>

          {efectivo && (
            <CCol md={6}>
              <HotelInput
                label="Efectivo recibido (L)"
                type="number"
                min={monto || 0}
                step="0.01"
                value={recibido}
                onChange={(e) => setRecibido(e.target.value)}
                required
              />

              <p className="mt-2">
                Cambio: L {cambio.toFixed(2)}
              </p>
            </CCol>
          )}

          {conTarjeta && (
            <CCol md={6}>
              <HotelSelect
                label="Tarjeta"
                value={tarjetaId}
                onChange={(e) => setTarjetaId(e.target.value)}
              >
                <option value="">Terminal POS (tarjeta no registrada)</option>
                {tarjetasMetodo.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.etiqueta}
                  </option>
                ))}
              </HotelSelect>
            </CCol>
          )}

          {metodo && !efectivo && (
            <CCol md={6}>
              <HotelInput
                label={metodo.requiereReferencia ? "Referencia de la transacción" : "Código de autorización (opcional)"}
                value={referencia}
                onChange={(e) => setReferencia(e.target.value)}
                required={Boolean(metodo.requiereReferencia)}
              />
            </CCol>
          )}
        </CRow>

        <HotelButton
          type="submit"
          className="mt-3"
          disabled={
            !metodo ||
            Number(saldoPendiente) <= 0 ||
            loading
          }
          loading={loading}
        >
          Agregar pago
        </HotelButton>
      </form>
    </HotelCard>
  )
}

export default PaymentForm