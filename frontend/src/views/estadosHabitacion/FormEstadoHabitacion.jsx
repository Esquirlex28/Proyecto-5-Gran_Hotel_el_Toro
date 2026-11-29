import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { CRow, CCol } from '@coreui/react'

import CIcon from '@coreui/icons-react'
import { cilFlagAlt } from '@coreui/icons'

import { postEstadoHabitacion, getEstadoHabitacion, putEstadoHabitacion } from '../../service/api'

import {
  HotelForm,
  HotelInput,
  HotelTextarea,
  HotelAlert,
  HotelLoader,
  HotelResultModal,
} from '../../components/hotel'

const FormEstadoHabitacion = () => {
  const navigate = useNavigate()
  const { id } = useParams()

  const esEdicion = id !== undefined

  // RESULTADO DE LA PETICION: null = sin mostrar, { ok, mensaje } = mostrar modal
  const [resultado, setResultado] = useState(null)
  // Solo hay que esperar (loader) cuando se edita, porque hay que traer el estado
  const [cargando, setCargando] = useState(esEdicion)
  const [guardando, setGuardando] = useState(false)
  const [errorCarga, setErrorCarga] = useState('')

  const [estado, setEstado] = useState({
    Nombre_Estado: '',
    Observaciones: '',
  })

  // OBTENER EL ESTADO CUANDO SE EDITA

  useEffect(() => {
    if (!esEdicion) return

    getEstadoHabitacion(id)
      .then((res) => {
        if (!res.ok) {
          setErrorCarga(res.mensaje)
          return
        }

        // Solo se copian los campos que usa el formulario
        setEstado({
          Nombre_Estado: res.datos.Nombre_Estado,
          Observaciones: res.datos.Observaciones ?? '',
        })
      })
      .catch(() => setErrorCarga('No fue posible conectar con el servidor.'))
      .finally(() => setCargando(false))
  }, [id, esEdicion])

  // CAMBIOS EN LOS CAMPOS

  const handleChange = (e) => {
    const { name, value } = e.target

    setEstado((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  // GUARDAR ESTADO

  const handleSubmit = (e) => {
    e.preventDefault()

    const peticionEstado = {
      Nombre_Estado: estado.Nombre_Estado.trim(),
      Observaciones: estado.Observaciones.trim(),
    }

    // Solo UNA peticion: PUT si se esta editando, POST si se esta creando

    const peticion = esEdicion
      ? putEstadoHabitacion(id, peticionEstado)
      : postEstadoHabitacion(peticionEstado)

    setGuardando(true)

    peticion
      // fetch no falla con errores 400/409/500: el backend responde { ok: false, mensaje }
      .then((res) => {
        setResultado({
          ok: Boolean(res.ok),
          mensaje: res.mensaje || (res.ok ? 'Operación realizada.' : 'No fue posible guardar.'),
        })
      })
      // Aqui solo se llega si el servidor no responde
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
      navigate('/panel/estadoshabitacion')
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
        <HotelLoader message="Cargando información del estado..." />
      ) : (
        <HotelForm
          title={esEdicion ? 'Editar estado de habitación' : 'Crear estado de habitación'}
          subtitle={
            esEdicion
              ? 'Modifique la información del estado.'
              : 'Complete la información del nuevo estado.'
          }
          icon={<CIcon icon={cilFlagAlt} size="xl" />}
          onSubmit={handleSubmit}
          onCancel={() => navigate('/panel/estadoshabitacion')}
          submitText="Guardar"
          loading={guardando}
          disabled={bloqueado}
          className="mb-4"
        >
          <CRow className="g-4">
            {/* NOMBRE DEL ESTADO */}

            <CCol xs={12}>
              <HotelInput
                type="text"
                name="Nombre_Estado"
                label="Nombre del estado"
                placeholder="Disponible"
                maxLength={100}
                required
                disabled={bloqueado}
                value={estado.Nombre_Estado}
                onChange={handleChange}
              />
            </CCol>

            {/* OBSERVACIONES */}

            <CCol xs={12}>
              <HotelTextarea
                label="Observaciones"
                rows={4}
                maxLength={500}
                helpText="Opcional. Máximo 500 caracteres."
                placeholder="Escriba las observaciones del estado..."
                name="Observaciones"
                disabled={bloqueado}
                value={estado.Observaciones}
                onChange={handleChange}
                showCount
              />
            </CCol>
          </CRow>
        </HotelForm>
      )}
    </>
  )
}

export default FormEstadoHabitacion
