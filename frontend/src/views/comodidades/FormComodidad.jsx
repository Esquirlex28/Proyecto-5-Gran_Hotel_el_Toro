import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { CRow, CCol } from '@coreui/react'

import CIcon from '@coreui/icons-react'
import { cilStar } from '@coreui/icons'

import { postComodidad, getComodidad, putComodidad } from '../../service/api'

import {
  HotelForm,
  HotelInput,
  HotelSwitch,
  HotelAlert,
  HotelLoader,
  HotelResultModal,
} from '../../components/hotel'

const FormComodidad = () => {
  const navigate = useNavigate()
  const { id } = useParams()

  const esEdicion = id !== undefined

  // RESULTADO DE LA PETICION: null = sin mostrar, { ok, mensaje } = mostrar modal
  const [resultado, setResultado] = useState(null)
  // Solo hay que esperar (loader) cuando se edita, porque hay que traer la comodidad
  const [cargando, setCargando] = useState(esEdicion)
  const [guardando, setGuardando] = useState(false)
  const [errorCarga, setErrorCarga] = useState('')

  const [comodidad, setComodidad] = useState({
    Nombre_Comodidad: '',
    Estado: 1,
  })

  // OBTENER LA COMODIDAD CUANDO SE EDITA

  useEffect(() => {
    if (!esEdicion) return

    getComodidad(id)
      .then((res) => {
        if (!res.ok) {
          setErrorCarga(res.mensaje)
          return
        }

        // Solo se copian los campos que usa el formulario
        setComodidad({
          Nombre_Comodidad: res.datos.Nombre_Comodidad,
          Estado: res.datos.Estado,
        })
      })
      .catch(() => setErrorCarga('No fue posible conectar con el servidor.'))
      .finally(() => setCargando(false))
  }, [id, esEdicion])

  // CAMBIOS EN LOS CAMPOS

  const handleChange = (e) => {
    const { name, value } = e.target

    setComodidad((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  // GUARDAR COMODIDAD

  const handleSubmit = (e) => {
    e.preventDefault()

    // Al crear solo se manda el nombre (la comodidad nace activa); al editar tambien el estado
    const peticion = esEdicion
      ? putComodidad(id, {
          Nombre_Comodidad: comodidad.Nombre_Comodidad.trim(),
          Estado: Number(comodidad.Estado),
        })
      : postComodidad({ Nombre_Comodidad: comodidad.Nombre_Comodidad.trim() })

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
      navigate('/panel/comodidades')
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
        <HotelLoader message="Cargando información de la comodidad..." />
      ) : (
        <HotelForm
          title={esEdicion ? 'Editar comodidad' : 'Crear comodidad'}
          subtitle={
            esEdicion
              ? 'Modifique la información de la comodidad.'
              : 'Complete la información de la nueva comodidad.'
          }
          icon={<CIcon icon={cilStar} size="xl" />}
          onSubmit={handleSubmit}
          onCancel={() => navigate('/panel/comodidades')}
          submitText="Guardar"
          loading={guardando}
          disabled={bloqueado}
          className="mb-4"
        >
          <CRow className="g-4">
            {/* NOMBRE DE LA COMODIDAD */}

            <CCol md={esEdicion ? 8 : 12}>
              <HotelInput
                type="text"
                name="Nombre_Comodidad"
                label="Nombre de la comodidad"
                placeholder="Aire acondicionado"
                maxLength={100}
                required
                disabled={bloqueado}
                value={comodidad.Nombre_Comodidad}
                onChange={handleChange}
              />
            </CCol>

            {/* ESTADO (solo al editar) */}

            {esEdicion && (
              <CCol md={4}>
                <HotelSwitch
                  label="Estado"
                  name="Estado"
                  activeText="Activa"
                  inactiveText="Inactiva"
                  disabled={bloqueado}
                  checked={Number(comodidad.Estado) === 1}
                  onChange={(e) =>
                    setComodidad((prev) => ({ ...prev, Estado: e.target.checked ? 1 : 0 }))
                  }
                />
              </CCol>
            )}
          </CRow>
        </HotelForm>
      )}
    </>
  )
}

export default FormComodidad
