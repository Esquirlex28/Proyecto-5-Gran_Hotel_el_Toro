import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CContainer, CRow, CCol } from '@coreui/react'

import { LandingHeader, LandingFooter } from '../../components/landing'
import {
  CartRoomItem,
  CartServiceItem,
  CartSummary,
  CartEmpty,
} from '../../components/landing/carrito'

import { HotelAlert } from '../../components/hotel'

import {
  calcularTotales,
  cambiarCantidadServicio,
  ISV,
  obtenerCarrito,
  obtenerGrupo,
  obtenerServiciosCarrito,
  quitarDelCarrito,
  quitarServicioCarrito,
  TURISMO,
} from '../../service/carrito'
import { obtenerSesionCliente } from '../../service/sesion'

import './landing.scss'

const Carrito = () => {
  const navigate = useNavigate()

  const [habitaciones, setHabitaciones] = useState(obtenerCarrito())
  const [servicios, setServicios] = useState(obtenerServiciosCarrito())

  const quitar = (habitacion) => {
    quitarDelCarrito(habitacion.id)
    setHabitaciones(obtenerCarrito())
  }

  // CAMBIAR CANTIDAD O QUITAR UN SERVICIO

  const cambiarCantidad = (servicio, cantidad) => {
    cambiarCantidadServicio(servicio.id, cantidad)
    setServicios(obtenerServiciosCarrito())
  }

  const quitarServicio = (servicio) => {
    quitarServicioCarrito(servicio.id)
    setServicios(obtenerServiciosCarrito())
  }

  const grupo = obtenerGrupo()
  const personas = habitaciones.reduce((suma, h) => suma + h.huespedes, 0)
  const faltan = grupo ? grupo.personas - personas : 0

  const totales = calcularTotales(habitaciones, servicios)

  return (
    <div className="hotel-landing">
      <LandingHeader key={habitaciones.length + servicios.length} />

      <main>
        <section className="landing-section">
          <CContainer>
            <div className="landing-section-heading">
              <span className="landing-section-label">Mi carrito</span>
              <h2>Habitaciones y servicios seleccionados</h2>
            </div>

            {habitaciones.length === 0 && servicios.length === 0 ? (
              <CartEmpty onContinue={() => navigate('/#habitaciones')} />
            ) : (
              <CRow className="g-4">
                {/* HABITACIONES Y SERVICIOS DEL CARRITO */}

                <CCol lg={8}>
                  {grupo && (
                    <HotelAlert color={faltan > 0 ? 'warning' : 'success'} className="mb-3">
                      Capacidad cubierta: {Math.min(personas, grupo.personas)} de {grupo.personas}{' '}
                      personas.
                      {faltan > 0 && (
                        <>
                          {' '}
                          Faltan lugares para {faltan}.{' '}
                          <Link to="/#habitaciones">Agregar otra habitación</Link>
                        </>
                      )}
                    </HotelAlert>
                  )}

                  {habitaciones.length === 0 && (
                    <HotelAlert color="info" className="mb-3">
                      Los servicios se reservan junto con una habitación.{' '}
                      <Link to="/#habitaciones">Elegir habitación</Link>
                    </HotelAlert>
                  )}

                  {habitaciones.map((h) => (
                    <CartRoomItem key={h.id} habitacion={h} onRemove={quitar} />
                  ))}

                  {servicios.length > 0 && <h3 className="h5 mt-4 mb-3">Servicios adicionales</h3>}

                  {servicios.map((s) => (
                    <CartServiceItem
                      key={s.id}
                      servicio={s}
                      onQuantityChange={cambiarCantidad}
                      onRemove={quitarServicio}
                    />
                  ))}
                </CCol>

                {/* RESUMEN */}

                <CCol lg={4}>
                  <CartSummary
                    alojamiento={totales.alojamiento}
                    servicios={totales.servicios}
                    isv={totales.isv}
                    turismo={totales.turismo}
                    porcentajeISV={ISV}
                    porcentajeTurismo={TURISMO}
                    cantidad={habitaciones.length + servicios.length}
                    isAuthenticated={Boolean(obtenerSesionCliente())}
                    onCheckout={() => navigate('/pago')}
                    onLogin={() => navigate('/login-cliente')}
                    disabled={faltan > 0 || habitaciones.length === 0}
                  />
                </CCol>
              </CRow>
            )}
          </CContainer>
        </section>
      </main>

      <LandingFooter />
    </div>
  )
}

export default Carrito
