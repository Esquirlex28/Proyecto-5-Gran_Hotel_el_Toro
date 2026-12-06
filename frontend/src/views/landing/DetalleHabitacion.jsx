import React, { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { CContainer, CRow, CCol } from '@coreui/react'

import { LandingHeader, LandingFooter } from '../../components/landing'
import {
  RoomGallery,
  RoomInfo,
  RoomAmenities,
  RoomBooking,
  RoomPriceSummary,
} from '../../components/landing/habitaciones'
import { HotelAlert, HotelLoader, HotelResultModal } from '../../components/hotel'

import { getHabitaciones, getHabitacionesLibres, getTemporadas } from '../../service/api'
import {
  agregarAlCarrito,
  calcularTotales,
  precioPorNoche,
  obtenerCarrito,
  obtenerGrupo,
  personasEnCarrito,
} from '../../service/carrito'
import { obtenerImagenHabitacion } from '../../utils/imagenesHabitacion'

import './landing.scss'

const DetalleHabitacion = () => {
  const { idTipo } = useParams()

  const grupo = obtenerGrupo()

  const [todas, setTodas] = useState([])
  const [libres, setLibres] = useState([])
  const [temporadas, setTemporadas] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [resultado, setResultado] = useState(null)

  const [reserva, setReserva] = useState({
    llegada: grupo?.llegada || '',
    salida: grupo?.salida || '',
    huespedes: 1,
    habitacion: '',
  })

  // OBTENER LAS HABITACIONES DEL TIPO Y LAS TEMPORADAS ALTAS

  useEffect(() => {
    const conFechas = grupo?.llegada && grupo?.salida && grupo.salida > grupo.llegada

    Promise.all([
      getHabitaciones(),
      conFechas ? getHabitacionesLibres(grupo.llegada, grupo.salida, 1) : null,
      getTemporadas(),
    ])
      .then(([res, resLibres, resTemporadas]) => {
        if (!res.ok) {
          setError(res.mensaje)
          return
        }
        setTodas(res.datos)
        if (resLibres?.ok) setLibres(resLibres.datos.map((h) => h.ID_Habitacion))
        if (resTemporadas.ok) setTemporadas(resTemporadas.datos)
      })
      .catch(() => setError('No fue posible conectar con el servidor.'))
      .finally(() => setCargando(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idTipo])

  // HABITACIONES LIBRES EN LAS FECHAS ELEGIDAS

  const consultarLibres = (llegada, salida) => {
    if (!llegada || !salida || salida <= llegada) {
      setLibres([])
      return
    }

    getHabitacionesLibres(llegada, salida, 1)
      .then((res) => setLibres(res.ok ? res.datos.map((h) => h.ID_Habitacion) : []))
      .catch(() => setLibres([]))
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    const nueva = { ...reserva, [name]: value }

    if (name === 'llegada' || name === 'salida') {
      nueva.habitacion = ''
      consultarLibres(nueva.llegada, nueva.salida)
    }

    setReserva(nueva)
  }

  // AGREGAR AL CARRITO

  const enCarrito = obtenerCarrito().map((h) => h.idHabitacion)
  const estaLibre = (h) => libres.includes(h.ID_Habitacion) && !enCarrito.includes(h.ID_Habitacion)

  const habitaciones = todas.filter((h) => h.ID_Tipo_Habitacion === Number(idTipo))
  const tipo = habitaciones[0]
  const disponibles = habitaciones.filter(estaLibre)
  const seleccionada = disponibles.find((h) => h.ID_Habitacion === Number(reserva.habitacion))

  // CAPACIDAD DEL GRUPO Y SIGUIENTE TIPO CON MAS CAPACIDAD

  const faltan = grupo ? grupo.personas - personasEnCarrito() : 0

  const siguiente = todas
    .filter((h) => estaLibre(h) && tipo && h.Capacidad_Maxima > tipo.Capacidad_Maxima)
    .sort((a, b) => a.Capacidad_Maxima - b.Capacidad_Maxima || a.Tarifa_Base - b.Tarifa_Base)[0]

  const noches =
    reserva.llegada && reserva.salida && reserva.salida > reserva.llegada
      ? (Date.parse(reserva.salida) - Date.parse(reserva.llegada)) / 86400000
      : 0

  const precioNoche = tipo ? precioPorNoche(tipo, reserva.llegada, reserva.salida, temporadas) : 0

  const { isv, turismo } = calcularTotales(tipo ? [{ precioNoche, noches }] : [])

  const agregar = () => {
    const primera = obtenerCarrito()[0]

    if (primera && (primera.llegada !== reserva.llegada || primera.salida !== reserva.salida)) {
      setResultado({
        ok: false,
        mensaje: `Las habitaciones del carrito son del ${primera.llegada} al ${primera.salida}. Use las mismas fechas.`,
      })
      return
    }

    agregarAlCarrito({
      id: `${seleccionada.ID_Habitacion}-${reserva.llegada}`,
      idHabitacion: seleccionada.ID_Habitacion,
      numero: seleccionada.Numero_Habitacion,
      nombre: tipo.Nombre_Tipo,
      imagen: obtenerImagenHabitacion(tipo.Nombre_Tipo),
      llegada: reserva.llegada,
      salida: reserva.salida,
      huespedes: Number(reserva.huespedes),
      noches,
      precioNoche,
    })

    setResultado({
      ok: true,
      mensaje: `Habitación ${seleccionada.Numero_Habitacion} agregada al carrito.`,
    })
    setReserva((prev) => ({ ...prev, habitacion: '' }))
  }

  return (
    <div className="hotel-landing">
      <LandingHeader key={obtenerCarrito().length} />

      <main>
        <section className="landing-section">
          <CContainer>
            <HotelResultModal resultado={resultado} onClose={() => setResultado(null)} />

            {error && (
              <HotelAlert color="danger" title="Error de conexión" className="mb-4">
                {error}
              </HotelAlert>
            )}

            {cargando ? (
              <HotelLoader message="Cargando habitación..." />
            ) : !tipo ? (
              !error && <HotelAlert color="warning">Esta habitación no existe.</HotelAlert>
            ) : (
              <>
                {grupo && (
                  <HotelAlert color={faltan > 0 ? 'warning' : 'success'} className="mb-4">
                    {faltan > 0
                      ? `Su grupo es de ${grupo.personas} personas y faltan lugares para ${faltan}. Agregue habitaciones hasta completar.`
                      : `Ya tiene lugar para las ${grupo.personas} personas de su grupo.`}

                    {faltan > 0 &&
                      (disponibles.length === 0 || tipo.Capacidad_Maxima < faltan) &&
                      siguiente && (
                        <>
                          {' '}
                          {disponibles.length === 0
                            ? 'No hay habitaciones de este tipo disponibles.'
                            : `Esta habitación es para ${tipo.Capacidad_Maxima}.`}{' '}
                          Le sugerimos{' '}
                          <Link to={`/habitacion/${siguiente.ID_Tipo_Habitacion}`}>
                            {siguiente.Nombre_Tipo} (hasta {siguiente.Capacidad_Maxima} personas)
                          </Link>
                          .
                        </>
                      )}
                  </HotelAlert>
                )}

                <CRow className="g-4">
                  {/* FOTOS, DATOS Y COMODIDADES */}

                  <CCol lg={8}>
                    <RoomGallery
                      images={[obtenerImagenHabitacion(tipo.Nombre_Tipo)]}
                      title={tipo.Nombre_Tipo}
                    />

                    <RoomInfo
                      nombre={tipo.Nombre_Tipo}
                      capacidad={tipo.Capacidad_Maxima}
                      vista={[...new Set(habitaciones.map((h) => h.Tipo_Vista))].join(', ')}
                      disponibles={disponibles.length}
                    />

                    <RoomAmenities
                      comodidades={(tipo.Comodidades ? tipo.Comodidades.split(', ') : []).map(
                        (nombre) => ({ nombre }),
                      )}
                    />
                  </CCol>

                  {/* FECHAS, HABITACION Y PRECIO */}

                  <CCol lg={4}>
                    <RoomBooking
                      values={reserva}
                      capacidad={tipo.Capacidad_Maxima}
                      habitaciones={disponibles.map((h) => ({
                        id: h.ID_Habitacion,
                        nombre: `Habitación ${h.Numero_Habitacion} · ${h.Nombre_Piso} · ${h.Tipo_Vista}`,
                      }))}
                      onChange={handleChange}
                    />

                    <RoomPriceSummary
                      precioNoche={precioNoche}
                      noches={noches}
                      isv={isv}
                      turismo={turismo}
                      onAddToCart={agregar}
                      disabled={!seleccionada}
                    />
                  </CCol>
                </CRow>
              </>
            )}
          </CContainer>
        </section>
      </main>

      <LandingFooter />
    </div>
  )
}

export default DetalleHabitacion
