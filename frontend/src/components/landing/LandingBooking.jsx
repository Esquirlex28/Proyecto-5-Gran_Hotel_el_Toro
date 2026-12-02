import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'

import {
  CContainer,
  CRow,
  CCol,
  CForm,
  CFormInput,
  CFormSelect,
  CButton,
  CAlert,
} from '@coreui/react'

import CIcon from '@coreui/icons-react'

import { cilCalendar, cilSearch } from '@coreui/icons'

import { guardarGrupo, obtenerGrupo, quitarGrupo } from '../../service/carrito'

const LandingBooking = () => {
  const navigate = useNavigate()

  const hoy = new Date()

  const fechaMinima = new Date(hoy.getTime() - hoy.getTimezoneOffset() * 60000)
    .toISOString()
    .split('T')[0]

  const [grupo, setGrupo] = useState(obtenerGrupo())

  const [reserva, setReserva] = useState({
    entrada: grupo?.llegada || '',
    salida: grupo?.salida || '',
    adultos: grupo?.adultos || '2',
    ninos: grupo?.ninos || '0',
  })

  const [error, setError] = useState('')

  const handleChange = (e) => {
    const { name, value } = e.target

    setReserva((prev) => ({
      ...prev,
      [name]: value,
    }))

    setError('')
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    if (!reserva.entrada || !reserva.salida) {
      setError('Seleccione las fechas de su estancia.')
      return
    }

    if (reserva.entrada < fechaMinima) {
      setError('La fecha de entrada no puede ser anterior a hoy.')
      return
    }

    if (reserva.salida <= reserva.entrada) {
      setError('La fecha de salida debe ser posterior a la entrada.')
      return
    }

    const nuevoGrupo = {
      llegada: reserva.entrada,
      salida: reserva.salida,
      adultos: reserva.adultos,
      ninos: reserva.ninos,
      personas: Number(reserva.adultos) + Number(reserva.ninos),
    }

    guardarGrupo(nuevoGrupo)
    setGrupo(nuevoGrupo)

    navigate('/#habitaciones')
    document.getElementById('habitaciones')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <section id="reservaciones" className="landing-booking">
      <CContainer>
        <div className="landing-booking-card">
          <div className="landing-booking-heading">
            <CIcon icon={cilCalendar} size="xl" />

            <div>
              <h2>Planifica tu estancia</h2>
              <p>Selecciona las fechas de tu próxima visita.</p>
            </div>
          </div>

          {error && <CAlert color="danger">{error}</CAlert>}

          {grupo && (
            <CAlert
              color="info"
              className="d-flex justify-content-between align-items-center flex-wrap gap-2"
            >
              <span>
                Reservando para <strong>{grupo.personas} personas</strong> del {grupo.llegada} al{' '}
                {grupo.salida}.
              </span>

              <CButton
                color="info"
                variant="outline"
                size="sm"
                onClick={() => {
                  quitarGrupo()
                  setGrupo(null)
                }}
              >
                Quitar grupo
              </CButton>
            </CAlert>
          )}

          <CForm onSubmit={handleSubmit}>
            <CRow className="g-3 align-items-end">
              {/* FECHA DE ENTRADA */}

              <CCol xs={12} md={6} xl={3}>
                <CFormInput
                  type="date"
                  name="entrada"
                  label="Check-in"
                  min={fechaMinima}
                  value={reserva.entrada}
                  onChange={handleChange}
                  required
                />
              </CCol>

              {/* FECHA DE SALIDA */}

              <CCol xs={12} md={6} xl={3}>
                <CFormInput
                  type="date"
                  name="salida"
                  label="Check-out"
                  min={reserva.entrada || fechaMinima}
                  value={reserva.salida}
                  onChange={handleChange}
                  required
                />
              </CCol>

              {/* ADULTOS */}

              <CCol xs={6} md={4} xl={2}>
                <CFormSelect
                  label="Adultos"
                  name="adultos"
                  value={reserva.adultos}
                  onChange={handleChange}
                >
                  {Array.from({ length: 20 }, (_, i) => i + 1).map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </CFormSelect>
              </CCol>

              {/* NINOS */}

              <CCol xs={6} md={4} xl={2}>
                <CFormSelect
                  label="Niños"
                  name="ninos"
                  value={reserva.ninos}
                  onChange={handleChange}
                >
                  {Array.from({ length: 11 }, (_, i) => i).map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </CFormSelect>
              </CCol>

              {/* BOTON CONSULTAR */}

              <CCol xs={12} xl={2}>
                <CButton type="submit" color="primary" className="landing-booking-button w-100">
                  <CIcon icon={cilSearch} className="me-2" />
                  Consultar
                </CButton>
              </CCol>
            </CRow>
          </CForm>
        </div>
      </CContainer>
    </section>
  )
}

export default LandingBooking
