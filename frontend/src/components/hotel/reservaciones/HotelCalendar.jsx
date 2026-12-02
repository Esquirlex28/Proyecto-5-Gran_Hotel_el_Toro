
import React, { useState } from 'react'
import { CButton } from '@coreui/react'
import './reservaciones.scss'

const estados = {
  1: { nombre: 'Confirmada', clase: 'confirmada' },
  2: { nombre: 'En curso', clase: 'en-curso' },
  3: { nombre: 'Finalizada', clase: 'finalizada' },
  4: { nombre: 'Cancelada', clase: 'cancelada' },
}

const diasSemana = [
  'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom',
]

const formatoFecha = (fecha) => {
  const anio = fecha.getFullYear()
  const mes = String(fecha.getMonth() + 1).padStart(2, '0')
  const dia = String(fecha.getDate()).padStart(2, '0')

  return `${anio}-${mes}-${dia}`
}

const HotelCalendar = ({
  reservaciones = [],
  onDateSelect,
  onReservationSelect,
}) => {
  const [mesActual, setMesActual] = useState(new Date())
  const [fechaSeleccionada, setFechaSeleccionada] = useState('')

  const anio = mesActual.getFullYear()
  const mes = mesActual.getMonth()

  const primerDia = new Date(anio, mes, 1)

  const desplazamiento = (primerDia.getDay() + 6) % 7

  const cantidadDias = new Date(anio, mes + 1, 0).getDate()

  const cantidadCeldas =
    Math.ceil((desplazamiento + cantidadDias) / 7) * 7

  const dias = Array.from(
    { length: cantidadCeldas },
    (_, i) => new Date(anio, mes, i - desplazamiento + 1),
  )

  const hoy = formatoFecha(new Date())

  const tituloMes = mesActual.toLocaleDateString('es-HN', {
    month: 'long',
    year: 'numeric',
  })

  const cambiarMes = (cantidad) => {
    setMesActual(new Date(anio, mes + cantidad, 1))
  }

  const seleccionarFecha = (fecha) => {
    setFechaSeleccionada(fecha)
    onDateSelect?.(fecha)
  }

  return (
    <div className="hotel-calendar">

      <div className="hotel-calendar-header">

        <div>
          <h4>Calendario de reservaciones</h4>
          <span className="hotel-calendar-month">
            {tituloMes}
          </span>
        </div>

        <div className="hotel-calendar-navigation">

          <CButton
            color="secondary"
            variant="outline"
            onClick={() => cambiarMes(-1)}
            aria-label="Mes anterior"
          >
            ‹
          </CButton>

          <CButton
            color="secondary"
            variant="outline"
            onClick={() => setMesActual(new Date())}
          >
            Hoy
          </CButton>

          <CButton
            color="secondary"
            variant="outline"
            onClick={() => cambiarMes(1)}
            aria-label="Mes siguiente"
          >
            ›
          </CButton>

        </div>
      </div>

      <div className="hotel-calendar-scroll">
        <div className="hotel-calendar-grid">

          {diasSemana.map((dia) => (
            <div
              key={dia}
              className="hotel-calendar-weekday"
            >
              {dia}
            </div>
          ))}

          {dias.map((dia) => {
            const fecha = formatoFecha(dia)

            const perteneceMes = dia.getMonth() === mes

            const reservasDelDia = reservaciones.filter(
              (reserva) =>
                fecha >= reserva.entrada &&
                fecha <= reserva.salida,
            )

            return (
              <div
                key={fecha}
                className={[
                  'hotel-calendar-day',
                  !perteneceMes ? 'outside-month' : '',
                  fecha === hoy ? 'today' : '',
                  fecha === fechaSeleccionada ? 'selected' : '',
                ].join(' ')}
              >

                <button
                  type="button"
                  className="hotel-calendar-day-number"
                  aria-label={`Seleccionar ${fecha}`}
                  aria-pressed={fecha === fechaSeleccionada}
                  onClick={() => seleccionarFecha(fecha)}
                >
                  {dia.getDate()}
                </button>

                <div className="hotel-calendar-events">

                  {reservasDelDia.map((reserva) => {
                    const estado =
                      estados[reserva.estado] || {
                        nombre: 'Sin estado',
                        clase: 'sin-estado',
                      }

                    const entrada = fecha === reserva.entrada
                    const salida = fecha === reserva.salida

                    return (
                      <button
                        type="button"
                        key={reserva.id}
                        className={
                          `hotel-calendar-event ${estado.clase}`
                        }
                        onClick={() =>
                          onReservationSelect?.(reserva)
                        }
                        title={
                          `${reserva.huesped} - ${estado.nombre}`
                        }
                      >
                        <strong>
                          Hab. {reserva.habitacion}
                        </strong>

                        <span>{reserva.huesped}</span>

                        {entrada && (
                          <small>Entrada</small>
                        )}

                        {salida && (
                          <small>Salida</small>
                        )}

                      </button>
                    )
                  })}

                </div>
              </div>
            )
          })}

        </div>
      </div>

      <div className="hotel-calendar-legend">

        {Object.entries(estados).map(([id, estado]) => (
          <div key={id}>

            <span
              className={
                `hotel-calendar-dot ${estado.clase}`
              }
            />

            {estado.nombre}

          </div>
        ))}

      </div>

    </div>
  )
}

export default HotelCalendar
