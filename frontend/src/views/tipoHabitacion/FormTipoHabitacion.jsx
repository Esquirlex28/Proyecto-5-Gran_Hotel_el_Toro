import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { CRow, CCol } from '@coreui/react'

import CIcon from '@coreui/icons-react'
import { cilTags } from '@coreui/icons'

import { postTipoHabitacion, getTipoHabitacion, putTipoHabitacion } from '../../service/api'

import {
  HotelForm,
  HotelInput,
  HotelAlert,
  HotelLoader,
  HotelResultModal,
} from '../../components/hotel'

const FormTipoHabitacion = () => {
  const navigate = useNavigate()
  const { id } = useParams()

  const esEdicion = id !== undefined

  // RESULTADO DE LA PETICION: null = sin mostrar, { ok, mensaje } = mostrar modal
  const [resultado, setResultado] = useState(null)
  // Solo hay que esperar (loader) cuando se edita, porque hay que traer el tipo
  const [cargando, setCargando] = useState(esEdicion)
  const [guardando, setGuardando] = useState(false)
  const [errorCarga, setErrorCarga] = useState('')

  const [tipo, setTipo] = useState({
    Nombre_Tipo: '',
    Capacidad_Maxima: 1,
    Tarifa_Base: '',
  })

  // OBTENER EL TIPO CUANDO SE EDITA

  useEffect(() => {
    if (!esEdicion) return

    getTipoHabitacion(id)
      .then((res) => {
        if (!res.ok) {
          setErrorCarga(res.mensaje)
          return
        }

        // Solo se copian los campos que usa el formulario
        setTipo({
          Nombre_Tipo: res.datos.Nombre_Tipo,
          Capacidad_Maxima: res.datos.Capacidad_Maxima,
          Tarifa_Base: res.datos.Tarifa_Base,
        })
      })
      .catch(() => setErrorCarga('No fue posible conectar con el servidor.'))
      .finally(() => setCargando(false))
  }, [id, esEdicion])

  // CAMBIOS EN LOS CAMPOS

  const handleChange = (e) => {
    const { name, value } = e.target

    setTipo((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  // GUARDAR TIPO DE HABITACION

  const handleSubmit = (e) => {
    e.preventDefault()

    const peticionTipo = {
      Nombre_Tipo: tipo.Nombre_Tipo.trim(),
      Capacidad_Maxima: Number(tipo.Capacidad_Maxima),
      Tarifa_Base: Number(tipo.Tarifa_Base),
    }

    // Solo UNA peticion: PUT si se esta editando, POST si se esta creando

    const peticion = esEdicion
      ? putTipoHabitacion(id, peticionTipo)
      : postTipoHabitacion(peticionTipo)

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
      navigate('/panel/tipohabitacion')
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
        <HotelLoader message="Cargando información del tipo de habitación..." />
      ) : (
        <HotelForm
          title={esEdicion ? 'Editar tipo de habitación' : 'Crear tipo de habitación'}
          subtitle={
            esEdicion
              ? 'Modifique la información del tipo de habitación.'
              : 'Complete la información del nuevo tipo de habitación.'
          }
          icon={<CIcon icon={cilTags} size="xl" />}
          onSubmit={handleSubmit}
          onCancel={() => navigate('/panel/tipohabitacion')}
          submitText="Guardar"
          loading={guardando}
          disabled={bloqueado}
          className="mb-4"
        >
          <CRow className="g-4">
            {/* NOMBRE DEL TIPO */}

            <CCol xs={12}>
              <HotelInput
                type="text"
                name="Nombre_Tipo"
                label="Nombre del tipo"
                placeholder="Suite"
                maxLength={100}
                required
                disabled={bloqueado}
                value={tipo.Nombre_Tipo}
                onChange={handleChange}
              />
            </CCol>

            {/* CAPACIDAD MAXIMA */}

            <CCol md={6}>
              <HotelInput
                type="number"
                name="Capacidad_Maxima"
                label="Capacidad máxima"
                placeholder="2"
                min={1}
                required
                disabled={bloqueado}
                value={tipo.Capacidad_Maxima}
                onChange={handleChange}
              />
            </CCol>

            {/* TARIFA BASE */}

            <CCol md={6}>
              <HotelInput
                type="number"
                name="Tarifa_Base"
                label="Tarifa base"
                placeholder="1500.00"
                min={0.01}
                step={0.01}
                required
                disabled={bloqueado}
                value={tipo.Tarifa_Base}
                onChange={handleChange}
              />
            </CCol>
          </CRow>
        </HotelForm>
      )}
    </>
  )
}

export default FormTipoHabitacion
