import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { CRow, CCol } from '@coreui/react'

import CIcon from '@coreui/icons-react'
import { cilCalendar } from '@coreui/icons'

import { postTemporadaAlta, getTemporadaAlta, putTemporadaAlta } from '../../service/api'

import {
  HotelForm,
  HotelInput,
  HotelDateInput,
  HotelSwitch,
  HotelAlert,
  HotelLoader,
  HotelResultModal,
} from '../../components/hotel'

const FormTemporada = () => {
  const navigate = useNavigate()
  const { id } = useParams()

  const esEdicion = id !== undefined

  const [resultado, setResultado] = useState(null)
  const [cargando, setCargando] = useState(esEdicion)
  const [guardando, setGuardando] = useState(false)
  const [errorCarga, setErrorCarga] = useState('')

  const [temporada, setTemporada] = useState({
    Nombre_Temporada: '',
    Fecha_Inicio: '',
    Fecha_Fin: '',
    Estado: 1,
  })

  // OBTENER LA TEMPORADA CUANDO SE EDITA

  useEffect(() => {
    if (!esEdicion) return

    getTemporadaAlta(id)
      .then((res) => {
        if (!res.ok) {
          setErrorCarga(res.mensaje)
          return
        }

        setTemporada({
          Nombre_Temporada: res.datos.Nombre_Temporada,
          Fecha_Inicio: String(res.datos.Fecha_Inicio).split('T')[0],
          Fecha_Fin: String(res.datos.Fecha_Fin).split('T')[0],
          Estado: Number(res.datos.Estado),
        })
      })
      .catch(() => setErrorCarga('No fue posible conectar con el servidor.'))
      .finally(() => setCargando(false))
  }, [id, esEdicion])

  // CAMBIOS EN LOS CAMPOS

  const handleChange = (e) => {
    const { name, value } = e.target

    setTemporada((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  // GUARDAR TEMPORADA

  const handleSubmit = (e) => {
    e.preventDefault()

    const peticionTemporada = {
      Nombre_Temporada: temporada.Nombre_Temporada.trim(),
      Fecha_Inicio: temporada.Fecha_Inicio,
      Fecha_Fin: temporada.Fecha_Fin,
      Estado: Number(temporada.Estado),
    }

    const peticion = esEdicion
      ? putTemporadaAlta(id, peticionTemporada)
      : postTemporadaAlta(peticionTemporada)

    setGuardando(true)

    peticion
      .then((res) => {
        setResultado({
          ok: Boolean(res.ok),
          mensaje: res.mensaje || (res.ok ? 'Operación realizada.' : 'No fue posible guardar.'),
        })
      })
      .catch(() => {
        setResultado({ ok: false, mensaje: 'No fue posible conectar con el servidor.' })
      })
      .finally(() => setGuardando(false))
  }

  const cerrarModal = () => {
    const exito = resultado?.ok

    setResultado(null)

    if (exito) {
      navigate('/panel/temporadas')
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

      {/* INDICADOR DE CARGA */}

      {cargando ? (
        <HotelLoader message="Cargando información de la temporada..." />
      ) : (
        <HotelForm
          title={esEdicion ? 'Editar temporada alta' : 'Crear temporada alta'}
          subtitle={
            esEdicion
              ? 'Modifique la información de la temporada.'
              : 'Complete la información de la nueva temporada alta.'
          }
          icon={<CIcon icon={cilCalendar} size="xl" />}
          onSubmit={handleSubmit}
          onCancel={() => navigate('/panel/temporadas')}
          submitText="Guardar"
          loading={guardando}
          disabled={bloqueado}
          className="mb-4"
        >
          <CRow className="g-4">
            {/* NOMBRE DE LA TEMPORADA */}

            <CCol xs={12}>
              <HotelInput
                type="text"
                name="Nombre_Temporada"
                label="Nombre de la temporada"
                placeholder="Semana Santa"
                maxLength={100}
                required
                disabled={bloqueado}
                value={temporada.Nombre_Temporada}
                onChange={handleChange}
              />
            </CCol>

            {/* FECHA DE INICIO */}

            <CCol md={6}>
              <HotelDateInput
                name="Fecha_Inicio"
                label="Fecha de inicio"
                required
                disabled={bloqueado}
                value={temporada.Fecha_Inicio}
                onChange={handleChange}
              />
            </CCol>

            {/* FECHA DE FIN */}

            <CCol md={6}>
              <HotelDateInput
                name="Fecha_Fin"
                label="Fecha de fin"
                min={temporada.Fecha_Inicio || undefined}
                required
                disabled={bloqueado}
                value={temporada.Fecha_Fin}
                onChange={handleChange}
              />
            </CCol>

            {/* ESTADO */}

            <CCol md={4}>
              <HotelSwitch
                label="Estado"
                name="Estado"
                helpText="Solo las temporadas activas aplican la tarifa de temporada alta."
                disabled={bloqueado}
                checked={Number(temporada.Estado) === 1}
                onChange={(e) =>
                  setTemporada((prev) => ({ ...prev, Estado: e.target.checked ? 1 : 0 }))
                }
              />
            </CCol>
          </CRow>
        </HotelForm>
      )}
    </>
  )
}

export default FormTemporada
