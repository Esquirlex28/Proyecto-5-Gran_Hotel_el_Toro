import React, { useEffect, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { CContainer, CRow, CCol, CCard, CCardBody, CButton } from '@coreui/react'

import { LandingHeader, LandingFooter } from '../../components/landing'
import {
  CheckoutSteps,
  GuestForm,
  BillingForm,
  PaymentMethods,
  PaymentSummary,
  BookingReview,
  CancellationPolicy,
} from '../../components/landing/checkout'
import { HotelResultModal } from '../../components/hotel'

import {
  getCliente,
  getPaises,
  getTarjetasHuesped,
  postReservacion,
  postServicioReservacion,
} from '../../service/api'
import {
  calcularTotales,
  obtenerCarrito,
  obtenerServiciosCarrito,
  vaciarCarrito,
} from '../../service/carrito'
import { obtenerSesionCliente } from '../../service/sesion'

import './landing.scss'

const politicas = [
  {
    id: 1,
    titulo: 'Cancelación gratuita',
    descripcion: 'Puede cancelar sin cargo hasta 48 horas antes de la fecha de llegada.',
  },
  {
    id: 2,
    titulo: 'Cancelación tardía',
    descripcion: 'Si cancela con menos de 48 horas se cobrará el anticipo pagado.',
  },
]

const Pago = () => {
  const navigate = useNavigate()
  const sesion = obtenerSesionCliente()
  const [habitaciones] = useState(obtenerCarrito)
  const [servicios] = useState(obtenerServiciosCarrito)
  const [guardando, setGuardando] = useState(false)

  const [paso, setPaso] = useState(1)
  const [cliente, setCliente] = useState({})
  const [tarjetas, setTarjetas] = useState([])
  const [paises, setPaises] = useState([])
  const [facturacion, setFacturacion] = useState({})
  const [tarjeta, setTarjeta] = useState('')
  const [pago, setPago] = useState({ modalidad: 'completo' })
  const [acepta, setAcepta] = useState(false)
  const [resultado, setResultado] = useState(null)

  // OBTENER LOS DATOS Y TARJETAS DEL CLIENTE

  useEffect(() => {
    if (!sesion) return

    getCliente(sesion.id_huesped).then((res) => {
      if (res.ok) setCliente(res.datos)
    })

    getPaises().then((res) => {
      if (res.ok) setPaises(res.datos)
    })

    getTarjetasHuesped(sesion.id_huesped).then((res) => {
      if (res.ok) setTarjetas(res.datos)
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (!sesion) return <Navigate to="/login-cliente" replace />
  if (habitaciones.length === 0) return <Navigate to="/carrito" replace />

  const huesped = {
    nombre: `${cliente.Primer_Nombre ?? ''} ${cliente.Segundo_Nombre ?? ''}`.trim(),
    apellido: `${cliente.Primer_Apellido ?? ''} ${cliente.Segundo_Apellido ?? ''}`.trim(),
    correo: cliente.Correo,
    telefono: cliente.Telefono,
    nacionalidad: paises.find((p) => p.ID_Pais === cliente.ID_Pais)?.Nacionalidad,
  }

  const metodos = tarjetas.map((t) => ({
    id: String(t.ID_Tarjeta),
    nombre: `${t.Marca || 'Tarjeta'} •••• ${t.Ultimos_Cuatro_Digitos}`,
    descripcion: t.Tipo_Tarjeta === 'CREDITO' ? 'Crédito' : 'Débito',
  }))

  const { total } = calcularTotales(habitaciones, servicios)
  const { llegada, salida } = habitaciones[0]

  const cambiarFacturacion = (e) => {
    const { name, value, type, checked } = e.target
    setFacturacion((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }))
  }

  // CONFIRMAR LA RESERVACION Y AGREGARLE LOS SERVICIOS

  const confirmar = async () => {
    setGuardando(true)

    try {
      const res = await postReservacion({
        ID_Huesped: sesion.id_huesped,
        Fecha_Entrada_Esperada: llegada,
        Fecha_Salida_Esperada: salida,
        Monto_Anticipo: Number(pago.importePagar ?? total),
        habitaciones: habitaciones.map((h) => ({ ID_Habitacion: h.idHabitacion })),
      })

      if (!res.ok) {
        setResultado({ ok: false, mensaje: res.mensaje })
        return
      }

      for (const servicio of servicios) {
        const resServicio = await postServicioReservacion({
          ID_Reservacion: res.datos.ID_Reservacion,
          ID_Servicio_Adicional: servicio.id,
          Cantidad: servicio.cantidad,
        })

        if (!resServicio.ok) {
          setResultado({
            ok: false,
            mensaje: `Se registró ${res.datos.Codigo_Reservacion}, pero no se agregó ${servicio.nombre}: ${resServicio.mensaje}`,
          })
          return
        }
      }

      vaciarCarrito()
      setResultado({
        ok: true,
        mensaje: `Reservación confirmada: ${res.datos.Codigo_Reservacion}.`,
      })
    } catch {
      setResultado({ ok: false, mensaje: 'No fue posible conectar con el servidor.' })
    } finally {
      setGuardando(false)
    }
  }

  // CERRAR EL MODAL: si se confirmo la reservacion se va a Mi cuenta

  const cerrarModal = () => {
    const exito = resultado?.ok

    setResultado(null)

    if (exito) {
      navigate('/mi-cuenta')
    }
  }

  return (
    <div className="hotel-landing">
      <LandingHeader />

      <main>
        <section className="landing-section">
          <CContainer>
            <HotelResultModal resultado={resultado} onClose={cerrarModal} />

            <div className="landing-section-heading">
              <span className="landing-section-label">Pago</span>
              <h2>Completar reservación</h2>
            </div>

            <CheckoutSteps currentStep={paso} onStepChange={setPaso} />

            <CRow className="g-4 mt-1">
              <CCol lg={8}>
                <CCard>
                  <CCardBody>
                    {/* PASO 1: DATOS DEL HUESPED Y FACTURACION */}

                    {paso === 1 && (
                      <>
                        <GuestForm values={huesped} showIdentity={false} permitirEdicion={false} />
                        <hr />
                        <BillingForm values={facturacion} onChange={cambiarFacturacion} />
                      </>
                    )}

                    {/* PASO 2: TARJETA */}

                    {paso === 2 && (
                      <PaymentMethods metodos={metodos} selected={tarjeta} onChange={setTarjeta} />
                    )}

                    {/* PASO 3: REVISAR Y CONFIRMAR */}

                    {paso === 3 && (
                      <>
                        <BookingReview
                          habitaciones={habitaciones}
                          servicios={servicios}
                          huesped={huesped}
                          facturacion={facturacion}
                          llegada={llegada}
                          salida={salida}
                          noches={(Date.parse(salida) - Date.parse(llegada)) / 86400000}
                          cantidadHuespedes={habitaciones.reduce((s, h) => s + h.huespedes, 0)}
                          metodoPago={metodos.find((m) => m.id === tarjeta)?.nombre}
                          modalidad={pago.modalidad}
                          total={total}
                          importePagar={pago.importePagar}
                          saldoPendiente={pago.saldoPendiente}
                        />
                        <hr />
                        <CancellationPolicy
                          politicas={politicas}
                          accepted={acepta}
                          onChange={setAcepta}
                        />
                      </>
                    )}

                    <div className="d-flex justify-content-between mt-4">
                      <CButton
                        color="secondary"
                        variant="outline"
                        onClick={() => (paso === 1 ? navigate('/carrito') : setPaso(paso - 1))}
                      >
                        Volver
                      </CButton>

                      {paso === 1 && (
                        <CButton color="primary" onClick={() => setPaso(2)}>
                          Continuar
                        </CButton>
                      )}

                      {paso === 3 && (
                        <CButton
                          color="primary"
                          disabled={!acepta || guardando}
                          onClick={confirmar}
                        >
                          Confirmar reservación
                        </CButton>
                      )}
                    </div>
                  </CCardBody>
                </CCard>
              </CCol>

              {/* RESUMEN DEL PAGO */}

              <CCol lg={4}>
                <PaymentSummary
                  total={total}
                  permitirAnticipo
                  porcentajeAnticipo={30}
                  modalidad={pago.modalidad}
                  onChange={(modalidad) => setPago({ modalidad })}
                  onPay={
                    paso === 2
                      ? (datos) => {
                          setPago(datos)
                          setPaso(3)
                        }
                      : undefined
                  }
                  disabled={paso !== 2 || !tarjeta}
                />
              </CCol>
            </CRow>
          </CContainer>
        </section>
      </main>

      <LandingFooter />
    </div>
  )
}

export default Pago
