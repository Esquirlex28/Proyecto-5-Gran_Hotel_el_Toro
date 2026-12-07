import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import {
  CContainer,
  CRow,
  CCol,
  CCard,
  CCardImage,
  CCardBody,
  CCardFooter,
  CButton,
  CBadge,
} from '@coreui/react'

import CIcon from '@coreui/icons-react'
import { cilPeople, cilWindow, cilStar } from '@coreui/icons'

import { getHabitaciones, getTemporadas } from '../../service/api'
import { obtenerGrupo, precioPorNoche } from '../../service/carrito'
import { obtenerImagenHabitacion } from '../../utils/imagenesHabitacion'
import { formatearMoneda } from '../../utils/formatos'

const LandingRooms = () => {
  const [habitaciones, setHabitaciones] = useState([])
  const [temporadas, setTemporadas] = useState([])

  // Si el servidor falla la seccion queda vacia (no se muestra un error tecnico al cliente)
  useEffect(() => {
    Promise.all([getHabitaciones(), getTemporadas()])
      .then(([res, resTemporadas]) => {
        if (res.ok) setHabitaciones(res.datos)
        if (resTemporadas.ok) setTemporadas(resTemporadas.datos)
      })
      .catch(() => {})
  }, [])

  // FECHAS PARA EL PRECIO: las que eligio el cliente o, si no hay, la noche de hoy
  const grupo = obtenerGrupo()
  const manana = new Date()
  manana.setDate(manana.getDate() + 1)

  const llegada = grupo?.llegada || new Date().toLocaleDateString('en-CA')
  const salida = grupo?.salida || manana.toLocaleDateString('en-CA')

  // Una card por tipo de habitacion, armada con las habitaciones de v_catalogo_habitaciones
  const tipos = []

  habitaciones.forEach((h) => {
    let tipo = tipos.find((t) => t.nombre === h.Nombre_Tipo)

    if (!tipo) {
      tipo = {
        id: h.ID_Tipo_Habitacion,
        nombre: h.Nombre_Tipo,
        capacidad: h.Capacidad_Maxima,
        tarifa: precioPorNoche(h, llegada, salida, temporadas),
        // Las comodidades son por tipo, asi que todas las habitaciones del tipo tienen las mismas
        comodidades: h.Comodidades ? h.Comodidades.split(', ') : [],
        vistas: [],
        disponibles: 0,
      }
      tipos.push(tipo)
    }

    if (h.Tipo_Vista && !tipo.vistas.includes(h.Tipo_Vista)) {
      tipo.vistas.push(h.Tipo_Vista)
    }

    if (h.Nombre_Estado === 'Disponible') {
      tipo.disponibles++
    }
  })

  tipos.sort((a, b) => Number(a.tarifa) - Number(b.tarifa))

  return (
    <section id="habitaciones" className="landing-section landing-rooms">
      <CContainer>
        <div className="landing-section-heading">
          <span className="landing-section-label">DESCANSO Y EXCLUSIVIDAD</span>

          <h2>Habitaciones y suites</h2>

          <p>Encuentra el espacio perfecto para tu estancia.</p>
        </div>

        <CRow
          xs={{ cols: 1 }}
          sm={{ cols: 2 }}
          lg={{ cols: 3 }}
          className="g-3 justify-content-center"
        >
          {tipos.map((t) => (
            <CCol key={t.nombre}>
              <CCard className="landing-room-card h-100">
                <div className="landing-room-image-wrapper">
                  <CCardImage
                    orientation="top"
                    src={obtenerImagenHabitacion(t.nombre)}
                    alt={t.nombre}
                    className="landing-room-image"
                    loading="lazy"
                  />

                  <CBadge className="landing-room-badge">
                    {t.disponibles > 0
                      ? `${t.disponibles} ${t.disponibles === 1 ? 'disponible' : 'disponibles'}`
                      : 'Agotada'}
                  </CBadge>
                </div>

                <CCardBody>
                  <h3 className="card-title">{t.nombre}</h3>

                  <p className="card-text">
                    Desde <strong>{formatearMoneda(t.tarifa)}</strong> / noche
                  </p>

                  <div className="landing-room-features">
                    <div>
                      <CIcon icon={cilPeople} className="me-2" />
                      Hasta {t.capacidad} {Number(t.capacidad) === 1 ? 'huésped' : 'huéspedes'}
                    </div>

                    {t.vistas.length > 0 && (
                      <div>
                        <CIcon icon={cilWindow} className="me-2" />
                        {t.vistas.join(', ')}
                      </div>
                    )}

                    {t.comodidades.length > 0 && (
                      <div>
                        <CIcon icon={cilStar} className="me-2" />
                        {t.comodidades.join(', ')}
                      </div>
                    )}
                  </div>
                </CCardBody>

                <CCardFooter>
                  <CButton
                    as={Link}
                    to={`/habitacion/${t.id}`}
                    color="primary"
                    variant="outline"
                    size="sm"
                    className="w-100"
                  >
                    Ver detalles
                  </CButton>
                </CCardFooter>
              </CCard>
            </CCol>
          ))}
        </CRow>
      </CContainer>
    </section>
  )
}

export default LandingRooms
