import React, { useState } from 'react'
import { CRow, CCol } from '@coreui/react'

import CIcon from '@coreui/icons-react'
import { cilCreditCard } from '@coreui/icons'

import { HotelModal, HotelButton, HotelInput, HotelSelect } from '../../../components/hotel'

import { postTarjeta } from '../../../service/api'

const anioActual = new Date().getFullYear()

const tarjetaVacia = {
  Tipo_Tarjeta: 'CREDITO',
  Marca: 'Visa',
  Numero_Tarjeta: '',
  Nombre_Titular: '',
  Mes_Expiracion: '',
  Año_Expiracion: '',
  Banco_Emisor: '',
}

// MODAL PARA AGREGAR UNA TARJETA DEL CLIENTE

const ModalAgregarTarjeta = ({ visible, idHuesped, onClose, onTerminado }) => {
  const [tarjeta, setTarjeta] = useState(tarjetaVacia)
  const [guardando, setGuardando] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target

    setTarjeta((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  // GUARDAR TARJETA

  const guardarTarjeta = (e) => {
    e.preventDefault()

    setGuardando(true)

    postTarjeta({
      ID_Huesped: idHuesped,
      Tipo_Tarjeta: tarjeta.Tipo_Tarjeta,
      Marca: tarjeta.Marca,
      Ultimos_Cuatro_Digitos: tarjeta.Numero_Tarjeta.slice(-4),
      Nombre_Titular: tarjeta.Nombre_Titular.trim(),
      Mes_Expiracion: Number(tarjeta.Mes_Expiracion),
      Año_Expiracion: Number(tarjeta.Año_Expiracion),
      Banco_Emisor: tarjeta.Banco_Emisor.trim(),
      Token_Pasarela: `SIM-${idHuesped}-${Date.now()}`,
    })
      .then((res) =>
        onTerminado({
          ok: Boolean(res.ok),
          mensaje: res.mensaje || (res.ok ? 'Tarjeta agregada.' : 'No fue posible guardar.'),
        }),
      )
      .catch(() => onTerminado({ ok: false, mensaje: 'No fue posible conectar con el servidor.' }))
      .finally(() => setGuardando(false))
  }

  return (
    <HotelModal
      visible={visible}
      onClose={onClose}
      title="Agregar tarjeta"
      subtitle="Por seguridad solo se guardan los últimos 4 dígitos."
      icon={<CIcon icon={cilCreditCard} size="lg" />}
      footer={
        <>
          <HotelButton color="secondary" variant="outline" disabled={guardando} onClick={onClose}>
            Cancelar
          </HotelButton>

          <HotelButton type="submit" form="form-tarjeta" color="primary" loading={guardando}>
            Guardar tarjeta
          </HotelButton>
        </>
      }
    >
      <form id="form-tarjeta" onSubmit={guardarTarjeta}>
        <CRow className="g-3">
          <CCol xs={12}>
            <HotelInput
              type="text"
              name="Numero_Tarjeta"
              label="Número de tarjeta"
              placeholder="4242424242424242"
              maxLength={16}
              pattern="[0-9]{16}"
              title="Ingrese los 16 dígitos de la tarjeta"
              required
              disabled={guardando}
              value={tarjeta.Numero_Tarjeta}
              onChange={handleChange}
            />
          </CCol>

          <CCol md={6}>
            <HotelSelect
              label="Marca"
              name="Marca"
              required
              disabled={guardando}
              value={tarjeta.Marca}
              onChange={handleChange}
            >
              <option value="Visa">Visa</option>
              <option value="Mastercard">Mastercard</option>
            </HotelSelect>
          </CCol>

          <CCol md={6}>
            <HotelSelect
              label="Tipo"
              name="Tipo_Tarjeta"
              required
              disabled={guardando}
              value={tarjeta.Tipo_Tarjeta}
              onChange={handleChange}
            >
              <option value="CREDITO">Crédito</option>
              <option value="DEBITO">Débito</option>
            </HotelSelect>
          </CCol>

          <CCol md={6}>
            <HotelInput
              type="text"
              name="Banco_Emisor"
              label="Banco emisor"
              placeholder="BAC Credomatic"
              maxLength={100}
              required
              disabled={guardando}
              value={tarjeta.Banco_Emisor}
              onChange={handleChange}
            />
          </CCol>

          <CCol md={6}>
            <HotelInput
              type="text"
              name="Nombre_Titular"
              label="Nombre del titular"
              placeholder="Como aparece en la tarjeta"
              maxLength={150}
              required
              disabled={guardando}
              value={tarjeta.Nombre_Titular}
              onChange={handleChange}
            />
          </CCol>

          <CCol md={6}>
            <HotelSelect
              label="Mes de vencimiento"
              name="Mes_Expiracion"
              required
              disabled={guardando}
              value={tarjeta.Mes_Expiracion}
              onChange={handleChange}
            >
              <option value="" disabled>
                Mes
              </option>
              {Array.from({ length: 12 }, (_, i) => i + 1).map((mes) => (
                <option key={mes} value={mes}>
                  {String(mes).padStart(2, '0')}
                </option>
              ))}
            </HotelSelect>
          </CCol>

          <CCol md={6}>
            <HotelInput
              type="number"
              name="Año_Expiracion"
              label="Año de vencimiento"
              placeholder={String(anioActual + 2)}
              min={anioActual}
              max={anioActual + 20}
              step={1}
              required
              disabled={guardando}
              value={tarjeta.Año_Expiracion}
              onChange={handleChange}
            />
          </CCol>
        </CRow>
      </form>
    </HotelModal>
  )
}

export default ModalAgregarTarjeta
