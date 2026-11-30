import React, { useState } from 'react'
import {
  CRow,
  CCol,
  CButton,
  CAlert,
} from '@coreui/react'

import {
  cilCreditCard,
  cilBank,
  cilWallet,
  cilMoney,
} from '@coreui/icons'

import {
  CheckoutSteps,
  GuestForm,
  PaymentMethods,
  BillingForm,
  PaymentSummary,
  BookingReview,
  CancellationPolicy,
} from '../checkout'

import { CartSummary } from '../carrito'

const habitaciones = [
  {
    id: 101,
    nombre: 'Sencilla Deluxe',
    numero: '101',
    cantidad: 1,
    precioNoche: 3200,
  },
]

const servicios = [
  {
    id: 1,
    nombre: 'Desayuno buffet',
    cantidad: 2,
    precio: 350,
  },
  {
    id: 2,
    nombre: 'Cena romántica',
    cantidad: 1,
    precio: 1200,
  },
]

const metodos = [
  {
    id: 1,
    nombre: 'Tarjeta de crédito',
    descripcion: 'Pago mediante tarjeta de crédito.',
    icono: cilCreditCard,
  },
  {
    id: 2,
    nombre: 'Tarjeta de débito',
    descripcion: 'Pago mediante tarjeta de débito.',
    icono: cilCreditCard,
  },
  {
    id: 3,
    nombre: 'Transferencia bancaria',
    descripcion: 'Transferencia a la cuenta del hotel.',
    icono: cilBank,
  },
  {
    id: 4,
    nombre: 'PayPal',
    descripcion: 'Pago mediante billetera digital.',
    icono: cilWallet,
  },
  {
    id: 5,
    nombre: 'Efectivo',
    descripcion: 'Pago directamente en el hotel.',
    icono: cilMoney,
  },
]

const politicas = [
  {
    id: 1,
    titulo: 'Cancelaciones',
    descripcion:
      'Sujetas a las condiciones de la tarifa seleccionada.',
  },
  {
    id: 2,
    titulo: 'Modificaciones',
    descripcion:
      'Los cambios de fechas están sujetos a disponibilidad.',
  },
  {
    id: 3,
    titulo: 'Reembolsos',
    descripcion:
      'Se aplicarán las condiciones establecidas por el hotel.',
  },
]

const CheckoutDemo = () => {
  const [paso, setPaso] = useState(1)

  const [huesped, setHuesped] = useState({
    nombre: 'Juan',
    apellido: 'Pérez',
    correo: 'juan@example.com',
    telefono: '0000-0000',
    nacionalidad: 'Hondureña',
    tipoDocumento: 'identidad',
    identidad: 'DEMO-001',
    observaciones: '',
  })

  const [facturacion, setFacturacion] = useState({
    requiereFactura: false,
    razonSocial: '',
    rtn: '',
    correoFactura: '',
    direccion: '',
  })

  const [metodoPago, setMetodoPago] = useState(1)
  const [modalidad, setModalidad] = useState('completo')
  const [aceptaPoliticas, setAceptaPoliticas] = useState(false)
  const [mensaje, setMensaje] = useState('')

  const alojamiento = 6400
  const totalServicios = 1900

  const redondear = (valor) =>
    Math.round(valor * 100) / 100

  const subtotal = alojamiento + totalServicios
  const descuento = redondear(subtotal * 0.10)
  const isv = redondear((subtotal - descuento) * 0.15)
  const turismo = redondear(alojamiento * 0.90 * 0.04)

  const total = redondear(
    subtotal - descuento + isv + turismo
  )

  const porcentajeAnticipo = 30

  const importePagar =
    modalidad === 'anticipo'
      ? redondear(total * porcentajeAnticipo / 100)
      : total

  const saldoPendiente = redondear(
    total - importePagar
  )

  const moneda = (valor) =>
    new Intl.NumberFormat('es-HN', {
      style: 'currency',
      currency: 'HNL',
    }).format(valor)

  const handleChange = (setter) => (e) => {
    const { name, value, type, checked } = e.target

    setter((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))

    setAceptaPoliticas(false)
    setMensaje('')
  }

  const cambiarPaso = (numero) => {
    setPaso(numero)
    setAceptaPoliticas(false)
    setMensaje('')
  }

  const confirmar = () => {
    if (!aceptaPoliticas) return

    setMensaje(
      'Reservación de prueba confirmada. No se realizó ningún cobro.'
    )
  }

  return (
    <section className="mb-5">

      <h2 className="mb-2">
        Componentes del checkout
      </h2>

      <p className="text-body-secondary">
        Demostración con una sesión de cliente simulada.
      </p>

      <CAlert color="info">
        Sesión de prueba iniciada: {huesped.nombre}{' '}
        {huesped.apellido}
      </CAlert>

      {mensaje && (
        <CAlert color="success">
          {mensaje}
        </CAlert>
      )}

      <CRow className="g-4">

        <CCol lg={8}>

          <CheckoutSteps
            currentStep={paso}
            onStepChange={cambiarPaso}
          />

          {paso === 1 && (
            <>

              <GuestForm
                values={huesped}
                onChange={handleChange(setHuesped)}
              />

              <CButton
                className="checkout-pay-button float-end"
                onClick={() => cambiarPaso(2)}
              >
                Continuar al pago
              </CButton>

            </>
          )}

          {paso === 2 && (
            <>

              <PaymentMethods
                metodos={metodos}
                selected={metodoPago}
                onChange={setMetodoPago}
              />

              <BillingForm
                values={facturacion}
                onChange={handleChange(setFacturacion)}
              />

              <PaymentSummary
                total={total}
                porcentajeAnticipo={porcentajeAnticipo}
                permitirAnticipo={true}
                modalidad={modalidad}
                onChange={setModalidad}
                onPay={() => cambiarPaso(3)}
              />

              <CButton
                color="secondary"
                variant="outline"
                onClick={() => cambiarPaso(1)}
              >
                Atrás
              </CButton>

            </>
          )}

          {paso === 3 && (
            <>

              <BookingReview
                habitaciones={habitaciones}
                servicios={servicios}
                huesped={huesped}
                facturacion={facturacion}
                llegada="30/11/2026"
                salida="02/12/2026"
                noches={2}
                cantidadHuespedes={2}
                metodoPago={
                  metodos.find(
                    (metodo) => metodo.id === metodoPago
                  )?.nombre
                }
                modalidad={modalidad}
                total={total}
                importePagar={importePagar}
                saldoPendiente={saldoPendiente}
              />

              <CancellationPolicy
                politicas={politicas}
                accepted={aceptaPoliticas}
                onChange={setAceptaPoliticas}
              />

              <div className="d-flex justify-content-between gap-2">

                <CButton
                  color="secondary"
                  variant="outline"
                  onClick={() => cambiarPaso(2)}
                >
                  Atrás
                </CButton>

                <CButton
                  className="checkout-pay-button"
                  disabled={!aceptaPoliticas || Boolean(mensaje)}
                  onClick={confirmar}
                >
                  Confirmar pago de prueba: {moneda(importePagar)}
                </CButton>

              </div>

            </>
          )}

        </CCol>

        <CCol lg={4}>

          <CartSummary
            titulo="Total de la estancia"
            alojamiento={alojamiento}
            servicios={totalServicios}
            descuento={descuento}
            isv={isv}
            turismo={turismo}
            porcentajeDescuento={10}
            porcentajeISV={15}
            porcentajeTurismo={4}
            showButton={false}
            showCount={false}
          />

        </CCol>

      </CRow>

    </section>
  )
}

export default CheckoutDemo