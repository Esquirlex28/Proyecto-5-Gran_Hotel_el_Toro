import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { CRow, CCol } from '@coreui/react'

import CIcon from '@coreui/icons-react'
import { cilBuilding } from '@coreui/icons'

import { postPiso, getPiso, putPiso } from '../../service/api'

import {
  HotelForm,
  HotelInput,
  HotelTextarea,
  HotelAlert,
  HotelLoader,
  HotelResultModal,
} from '../../components/hotel'

const FormPiso = () => {
  const navigate = useNavigate()
  const { id } = useParams()

  const esEdicion = id !== undefined

  // RESULTADO DE LA PETICION: null = sin mostrar, { ok, mensaje } = mostrar modal
  const [resultado, setResultado] = useState(null)
  // Solo hay que esperar (loader) cuando se edita, porque hay que traer el piso
  const [cargando, setCargando] = useState(esEdicion)
  const [guardando, setGuardando] = useState(false)
  const [errorCarga, setErrorCarga] = useState('')

  const [piso, setPiso] = useState({
    Codigo_Piso: '',
    Nombre_Piso: '',
    Capacidad_Habitaciones: 1,
    Observaciones: '',
  })

  // OBTENER EL PISO CUANDO SE EDITA

  useEffect(() => {
    if (!esEdicion) return

    getPiso(id)
      .then((res) => {
        if (!res.ok) {
          setErrorCarga(res.mensaje)
          return
        }

        // Solo se copian los campos que usa el formulario
        setPiso({
          Codigo_Piso: res.datos.Codigo_Piso,
          Nombre_Piso: res.datos.Nombre_Piso,
          Capacidad_Habitaciones: res.datos.Capacidad_Habitaciones,
          Observaciones: res.datos.Observaciones ?? '',
        })
      })
      .catch(() => setErrorCarga('No fue posible conectar con el servidor.'))
      .finally(() => setCargando(false))
  }, [id, esEdicion])

  // CAMBIOS EN LOS CAMPOS

  const handleChange = (e) => {
    const { name, value } = e.target

    setPiso((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  // GUARDAR PISO

  const handleSubmit = (e) => {
    e.preventDefault()

    const peticionPiso = {
      Codigo_Piso: piso.Codigo_Piso.trim(),
      Nombre_Piso: piso.Nombre_Piso.trim(),
      Capacidad_Habitaciones: Number(piso.Capacidad_Habitaciones),
      Observaciones: piso.Observaciones.trim(),
    }

    // Solo UNA peticion: PUT si se esta editando, POST si se esta creando

    const peticion = esEdicion ? putPiso(id, peticionPiso) : postPiso(peticionPiso)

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
      navigate('/panel/pisos')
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
        <HotelLoader message="Cargando información del piso..." />
      ) : (
        <HotelForm
          title={esEdicion ? 'Editar piso' : 'Crear piso'}
          subtitle={
            esEdicion
              ? 'Modifique la información del piso.'
              : 'Complete la información del nuevo piso.'
          }
          icon={<CIcon icon={cilBuilding} size="xl" />}
          onSubmit={handleSubmit}
          onCancel={() => navigate('/panel/pisos')}
          submitText="Guardar"
          loading={guardando}
          disabled={bloqueado}
          className="mb-4"
        >
          <CRow className="g-4">
            {/* CODIGO DEL PISO */}

            <CCol md={6}>
              <HotelInput
                type="text"
                name="Codigo_Piso"
                label="Código del piso"
                placeholder="P-01"
                maxLength={25}
                required
                disabled={bloqueado}
                value={piso.Codigo_Piso}
                onChange={handleChange}
              />
            </CCol>

            {/* NOMBRE DEL PISO */}

            <CCol md={6}>
              <HotelInput
                type="text"
                name="Nombre_Piso"
                label="Nombre del piso"
                placeholder="Piso 1"
                maxLength={50}
                required
                disabled={bloqueado}
                value={piso.Nombre_Piso}
                onChange={handleChange}
              />
            </CCol>

            {/* CAPACIDAD DE HABITACIONES */}

            <CCol xs={12}>
              <HotelInput
                type="number"
                name="Capacidad_Habitaciones"
                label="Capacidad de habitaciones"
                placeholder="20"
                min={1}
                required
                disabled={bloqueado}
                value={piso.Capacidad_Habitaciones}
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
                placeholder="Escriba las observaciones del piso..."
                name="Observaciones"
                disabled={bloqueado}
                value={piso.Observaciones}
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

export default FormPiso
