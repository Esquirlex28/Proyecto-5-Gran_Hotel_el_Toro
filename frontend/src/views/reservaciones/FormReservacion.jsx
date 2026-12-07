import React, { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { CRow, CCol } from '@coreui/react'

import CIcon from '@coreui/icons-react'
import { cilCalendar } from '@coreui/icons'

import {
  getClientes,
  getHabitacionesLibres,
  getTemporadas,
  postReservacion,
} from '../../service/api'
import { calcularTotales, precioPorNoche, ISV, TURISMO } from '../../service/carrito'

import {
  HotelForm,
  HotelInput,
  HotelSelect,
  HotelTextarea,
  HotelAlert,
  HotelLoader,
  HotelResultModal,
} from '../../components/hotel'
import ReservationDateRange from '../../components/hotel/reservaciones/ReservationDateRange'
import RoomAvailability from '../../components/hotel/reservaciones/RoomAvailability'
import { formatearMoneda } from '../../utils/formatos'

const hoy = new Date().toLocaleDateString('en-CA')

const FormReservacion = () => {
  const navigate = useNavigate()
  const [parametros] = useSearchParams()

  // RESULTADO DE LA PETICION: null = sin mostrar, { ok, mensaje } = mostrar modal
  const [resultado, setResultado] = useState(null)
  const [guardando, setGuardando] = useState(false)
  const [errorCarga, setErrorCarga] = useState('')

  const [clientes, setClientes] = useState([])
  const [temporadas, setTemporadas] = useState([])
  const [disponibles, setDisponibles] = useState([])
  const [buscando, setBuscando] = useState(false)
  const [mensajeDisponibles, setMensajeDisponibles] = useState('')

  const entradaInicial = parametros.get('entrada') >= hoy ? parametros.get('entrada') : ''

  const [reservacion, setReservacion] = useState({
    ID_Huesped: '',
    Huespedes: 1,
    Entrada: entradaInicial,
    Salida: '',
    Habitaciones: [],
    Descripcion: '',
    Monto_Anticipo: 0,
  })

  // OBTENER CLIENTES PARA EL SELECT Y TEMPORADAS ALTAS PARA EL PRECIO

  useEffect(() => {
    Promise.all([getClientes(), getTemporadas()])
      .then(([res, resTemporadas]) => {
        if (!res.ok) {
          setErrorCarga(res.mensaje)
          return
        }
        setClientes(res.datos)
        if (resTemporadas.ok) setTemporadas(resTemporadas.datos)
      })
      .catch(() => setErrorCarga('No fue posible conectar con el servidor.'))
  }, [])

  const { Entrada, Salida, Huespedes } = reservacion

  // CONSULTAR HABITACIONES LIBRES PARA LAS FECHAS ELEGIDAS

  const consultarDisponibles = (entrada, salida) => {
    setDisponibles([])
    setMensajeDisponibles('')

    if (!entrada || !salida || salida <= entrada) return

    setBuscando(true)

    getHabitacionesLibres(entrada, salida, 1)
      .then((res) => {
        if (!res.ok) {
          setMensajeDisponibles(res.mensaje)
          return
        }
        setDisponibles(res.datos)
        if (res.datos.length === 0) setMensajeDisponibles(res.mensaje)
      })
      .catch(() => setMensajeDisponibles('No fue posible conectar con el servidor.'))
      .finally(() => setBuscando(false))
  }

  // CAMBIOS EN LOS CAMPOS

  const handleChange = (e) => {
    const { name, value } = e.target

    setReservacion((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const cambiarFechas = ({ entrada, salida }) => {
    setReservacion((prev) => ({ ...prev, Entrada: entrada, Salida: salida, Habitaciones: [] }))
    consultarDisponibles(entrada, salida)
  }

  // MARCAR O QUITAR UNA HABITACION

  const marcarHabitacion = (h) => {
    setReservacion((prev) => ({
      ...prev,
      Habitaciones: prev.Habitaciones.includes(h.id)
        ? prev.Habitaciones.filter((id) => id !== h.id)
        : [...prev.Habitaciones, h.id],
    }))
  }

  // CAPACIDAD Y COTIZACION DE LAS HABITACIONES ELEGIDAS

  const seleccionadas = disponibles.filter((h) =>
    reservacion.Habitaciones.includes(h.ID_Habitacion),
  )

  const capacidad = seleccionadas.reduce((suma, h) => suma + h.Capacidad_Maxima, 0)
  const capacidadCompleta = seleccionadas.length > 0 && capacidad >= Number(Huespedes)

  const noches =
    Entrada && Salida && Salida > Entrada
      ? Math.round((Date.parse(Salida) - Date.parse(Entrada)) / 86400000)
      : 0

  const precio = (h) => precioPorNoche(h, Entrada, Salida, temporadas)

  const cotizacion =
    seleccionadas.length > 0
      ? calcularTotales(seleccionadas.map((h) => ({ precioNoche: precio(h), noches })))
      : null

  // GUARDAR RESERVACION

  const handleSubmit = (e) => {
    e.preventDefault()

    const peticionReservacion = {
      ID_Huesped: Number(reservacion.ID_Huesped),
      Fecha_Entrada_Esperada: Entrada,
      Fecha_Salida_Esperada: Salida,
      Monto_Anticipo: Number(reservacion.Monto_Anticipo),
      habitaciones: seleccionadas.map((h) => ({
        ID_Habitacion: h.ID_Habitacion,
        Descripcion: reservacion.Descripcion.trim(),
      })),
    }

    setGuardando(true)

    postReservacion(peticionReservacion)
      .then((res) => {
        setResultado({
          ok: Boolean(res.ok),
          mensaje: res.ok
            ? `${res.mensaje}: ${res.datos.Codigo_Reservacion}`
            : res.mensaje || 'No fue posible guardar.',
        })
      })
      .catch(() => {
        setResultado({ ok: false, mensaje: 'No fue posible conectar con el servidor.' })
      })
      .finally(() => setGuardando(false))
  }

  // CERRAR EL MODAL: si salio bien se regresa, si fallo se queda para corregir

  const cerrarModal = () => {
    const exito = resultado?.ok

    setResultado(null)

    if (exito) {
      navigate('/panel/reservaciones')
    }
  }

  const bloqueado = guardando || Boolean(errorCarga)

  return (
    <>
      {/* MODAL CON EL RESULTADO DE LA PETICION */}

      <HotelResultModal resultado={resultado} onClose={cerrarModal} />

      {/* ERROR AL CARGAR LOS DATOS */}

      {errorCarga && (
        <HotelAlert color="danger" title="Error de conexión" className="mb-4">
          {errorCarga}
        </HotelAlert>
      )}

      <HotelForm
        title="Nueva reservación"
        subtitle="Elija fechas y personas, seleccione las habitaciones necesarias y registre el anticipo."
        icon={<CIcon icon={cilCalendar} size="xl" />}
        onSubmit={handleSubmit}
        onCancel={() => navigate('/panel/reservaciones')}
        submitText="Registrar reservación"
        loading={guardando}
        disabled={bloqueado || !capacidadCompleta}
        className="mb-4"
      >
        <CRow className="g-4">
          {/* HUESPED TITULAR */}

          <CCol md={8}>
            <HotelSelect
              label="Huésped titular"
              name="ID_Huesped"
              required
              disabled={bloqueado}
              value={reservacion.ID_Huesped}
              onChange={handleChange}
            >
              <option value="" disabled>
                Seleccione el huésped
              </option>

              {clientes.map((c) => (
                <option key={c.ID_Huesped} value={c.ID_Huesped}>
                  {c.Primer_Nombre} {c.Primer_Apellido} — {c.DNI || c.Pasaporte}
                </option>
              ))}
            </HotelSelect>
          </CCol>

          {/* NUMERO DE HUESPEDES */}

          <CCol md={4}>
            <HotelInput
              type="number"
              name="Huespedes"
              label="Número de huéspedes"
              min={1}
              step={1}
              required
              disabled={bloqueado}
              value={reservacion.Huespedes}
              onChange={handleChange}
            />
          </CCol>

          {/* FECHAS DE ENTRADA Y SALIDA */}

          <CCol xs={12}>
            <ReservationDateRange
              entrada={Entrada}
              salida={Salida}
              minDate={hoy}
              disabled={bloqueado}
              onChange={cambiarFechas}
            />
          </CCol>

          {/* HABITACIONES LIBRES */}

          <CCol xs={12}>
            {buscando ? (
              <HotelLoader message="Consultando disponibilidad..." />
            ) : mensajeDisponibles ? (
              <HotelAlert color="warning">{mensajeDisponibles}</HotelAlert>
            ) : (
              <RoomAvailability
                habitaciones={disponibles.map((h) => ({
                  id: h.ID_Habitacion,
                  numero: h.Numero_Habitacion,
                  tipo: h.Nombre_Tipo,
                  capacidad: h.Capacidad_Maxima,
                  precio: precio(h),
                }))}
                entrada={Entrada}
                salida={Salida}
                selectedIds={reservacion.Habitaciones}
                onToggle={marcarHabitacion}
              />
            )}
          </CCol>

          {/* CAPACIDAD ELEGIDA CONTRA HUESPEDES */}

          {seleccionadas.length > 0 && (
            <CCol xs={12}>
              <HotelAlert color={capacidadCompleta ? 'success' : 'warning'}>
                Capacidad seleccionada: {capacidad} de {Huespedes} huéspedes.
                {!capacidadCompleta && ' Seleccione otra habitación para cubrir a todos.'}
              </HotelAlert>
            </CCol>
          )}

          {/* COTIZACION Y ANTICIPO */}

          {cotizacion && (
            <>
              <CCol md={6}>
                <div className="bg-body-tertiary rounded p-3 h-100">
                  <h5>Cotización de la estancia</h5>

                  {seleccionadas.map((h) => (
                    <div key={h.ID_Habitacion} className="d-flex justify-content-between">
                      <span>
                        Habitación {h.Numero_Habitacion} · {noches} noches ×{' '}
                        {formatearMoneda(precio(h))}
                      </span>
                      <span>{formatearMoneda(precio(h) * noches)}</span>
                    </div>
                  ))}

                  <div className="d-flex justify-content-between mt-2">
                    <strong>Alojamiento</strong>
                    <strong>{formatearMoneda(cotizacion.alojamiento)}</strong>
                  </div>

                  <div className="d-flex justify-content-between mt-2">
                    <span>ISV {ISV}%</span>
                    <span>{formatearMoneda(cotizacion.isv)}</span>
                  </div>

                  <div className="d-flex justify-content-between mt-2">
                    <span>Impuesto turístico {TURISMO}%</span>
                    <span>{formatearMoneda(cotizacion.turismo)}</span>
                  </div>

                  <hr />

                  <div className="d-flex justify-content-between">
                    <strong>Total estimado</strong>
                    <strong>{formatearMoneda(cotizacion.total)}</strong>
                  </div>

                  <small className="text-body-secondary">
                    Con tarifa base. Las noches en temporada alta se cobran con la tarifa de
                    temporada alta al facturar.
                  </small>
                </div>
              </CCol>

              <CCol md={6}>
                <HotelInput
                  type="number"
                  name="Monto_Anticipo"
                  label="Anticipo (L)"
                  min={0}
                  max={cotizacion.total}
                  step={0.01}
                  required
                  disabled={bloqueado}
                  value={reservacion.Monto_Anticipo}
                  onChange={handleChange}
                />

                <div className="mt-4">
                  <HotelTextarea
                    label="Observaciones"
                    rows={3}
                    maxLength={500}
                    placeholder="Cuna adicional, llegada tarde..."
                    name="Descripcion"
                    disabled={bloqueado}
                    value={reservacion.Descripcion}
                    onChange={handleChange}
                    showCount
                  />
                </div>
              </CCol>
            </>
          )}
        </CRow>
      </HotelForm>
    </>
  )
}

export default FormReservacion
