import React, { useState } from 'react'
import { CRow, CCol, CAlert, CButton } from '@coreui/react'

import {
  CartButton,
  CartRoomItem,
  CartServiceItem,
  CartSummary,
  CartDates,
  CartEmpty,
} from '../carrito'

import imagenHabitacion from '../../../assets/images/landing/hotel-habitacion.png'
import imagenRestaurante from '../../../assets/images/landing/hotel-restaurante.png'

const habitacionesIniciales = [
  {
    id: 101,
    nombre: 'Sencilla Deluxe',
    numero: '101',
    imagen: imagenHabitacion,
    precioNoche: 3200,
    cantidad: 1,
    maxCantidad: 1,
  },
]

const serviciosIniciales = [
  {
    id: 1,
    nombre: 'Desayuno buffet',
    descripcion: 'Desayuno durante la estancia.',
    categoria: 'Alimentación',
    imagen: imagenRestaurante,
    precio: 350,
    cantidad: 2,
    unidad: 'persona',
    maxCantidad: 10,
  },
  {
    id: 2,
    nombre: 'Cena romántica',
    categoria: 'Alimentación',
    imagen: imagenRestaurante,
    precio: 1200,
    cantidad: 1,
    unidad: 'servicio',
    maxCantidad: 5,
  },
]

const fechaFutura = (dias) => {
  const fecha = new Date()
  fecha.setDate(fecha.getDate() + dias)

  return [
    fecha.getFullYear(),
    String(fecha.getMonth() + 1).padStart(2, '0'),
    String(fecha.getDate()).padStart(2, '0'),
  ].join('-')
}

const CartDemo = () => {
  const [habitaciones, setHabitaciones] = useState(
    habitacionesIniciales
  )

  const [servicios, setServicios] = useState(
    serviciosIniciales
  )

  const [fechas, setFechas] = useState({
    llegada: fechaFutura(1),
    salida: fechaFutura(3),
    huespedes: '2',
  })

  const [estancia, setEstancia] = useState({
    llegada: fechaFutura(1),
    salida: fechaFutura(3),
    huespedes: '2',
    noches: 2,
  })

  const [autenticado, setAutenticado] = useState(false)
  const [mensaje, setMensaje] = useState('')

  const cambiarCantidad = (setter, articulo, cantidad) => {
    setter((prev) =>
      prev.map((item) =>
        item.id === articulo.id
          ? { ...item, cantidad }
          : item
      )
    )
  }

  const eliminar = (setter, articulo) => {
    setter((prev) =>
      prev.filter((item) => item.id !== articulo.id)
    )
  }

  const alojamiento = habitaciones.reduce(
    (total, item) =>
      total +
      item.precioNoche * item.cantidad * estancia.noches,
    0
  )

  const totalServicios = servicios.reduce(
    (total, item) => total + item.precio * item.cantidad,
    0
  )

  const cantidad = [...habitaciones, ...servicios].reduce(
    (total, item) => total + item.cantidad,
    0
  )

  const redondear = (valor) =>
    Math.round(valor * 100) / 100

  const subtotal = alojamiento + totalServicios

  const descuento = redondear(subtotal * 0.10)

  const isv = redondear((subtotal - descuento) * 0.15)

  const turismo = redondear(alojamiento * 0.90 * 0.04)

  const restablecer = () => {
    setHabitaciones(habitacionesIniciales)
    setServicios(serviciosIniciales)
    setMensaje('')
  }

  return (
    <section className="mb-5">

      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2>Componentes del carrito</h2>

        <CartButton
          cantidad={cantidad}
          onClick={() =>
            setMensaje('Estás visualizando el carrito de prueba.')
          }
        />
      </div>

      <p className="text-body-secondary">
        Demostración del carrito de reservaciones.
      </p>

      <div className="d-flex flex-wrap gap-2 mb-4">

        <CButton
          color="primary"
          variant="outline"
          onClick={() => {
            setAutenticado(!autenticado)
            setMensaje('')
          }}
        >
          {autenticado
            ? 'Simular cierre de sesión'
            : 'Simular inicio de sesión'}
        </CButton>

        <CButton
          color="secondary"
          variant="outline"
          onClick={restablecer}
        >
          Restablecer carrito
        </CButton>

      </div>

      {mensaje && (
        <CAlert color="info">
          {mensaje}
        </CAlert>
      )}

      {cantidad === 0 ? (
        <CartEmpty onContinue={restablecer} />
      ) : (
        <CRow className="g-4">

          <CCol lg={8}>

            <CartDates
              values={fechas}
              capacidad={2}
              onChange={(e) =>
                setFechas((prev) => ({
                  ...prev,
                  [e.target.name]: e.target.value,
                }))
              }
              onUpdate={(datos) => {
                setEstancia(datos)
                setMensaje('Fechas actualizadas en la demostración.')
              }}
            />

            <h4 className="mt-4 mb-3">
              Habitaciones seleccionadas
            </h4>

            {habitaciones.map((habitacion) => (
              <CartRoomItem
                key={habitacion.id}
                habitacion={{
                  ...habitacion,
                  ...estancia,
                }}
                onQuantityChange={(item, valor) =>
                  cambiarCantidad(setHabitaciones, item, valor)
                }
                onRemove={(item) =>
                  eliminar(setHabitaciones, item)
                }
              />
            ))}

            <h4 className="mt-4 mb-3">
              Servicios adicionales
            </h4>

            {servicios.map((servicio) => (
              <CartServiceItem
                key={servicio.id}
                servicio={servicio}
                onQuantityChange={(item, valor) =>
                  cambiarCantidad(setServicios, item, valor)
                }
                onRemove={(item) =>
                  eliminar(setServicios, item)
                }
              />
            ))}

          </CCol>

          <CCol lg={4}>

            <CartSummary
              alojamiento={alojamiento}
              servicios={totalServicios}
              descuento={descuento}
              isv={isv}
              turismo={turismo}
              porcentajeDescuento={10}
              porcentajeISV={15}
              porcentajeTurismo={4}
              cantidad={cantidad}
              isAuthenticated={autenticado}
              disabled={habitaciones.length === 0}
              onLogin={() =>
                setMensaje(
                  'Debes iniciar sesión antes de continuar.'
                )
              }
              onCheckout={() =>
                setMensaje(
                  'Acceso al checkout simulado correctamente.'
                )
              }
            />

          </CCol>

        </CRow>
      )}

    </section>
  )
}

export default CartDemo