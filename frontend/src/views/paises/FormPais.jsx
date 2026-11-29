import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { CRow, CCol } from '@coreui/react'

import CIcon from '@coreui/icons-react'
import { cilGlobeAlt } from '@coreui/icons'

import { postPais, getPais, putPais } from '../../service/api'

import {
  HotelForm,
  HotelInput,
  HotelSwitch,
  HotelAlert,
  HotelLoader,
  HotelResultModal,
} from '../../components/hotel'

const FormPais = () => {
  const navigate = useNavigate()
  const { id } = useParams()

  const esEdicion = id !== undefined

  // RESULTADO DE LA PETICION: null = sin mostrar, { ok, mensaje } = mostrar modal
  const [resultado, setResultado] = useState(null)
  // Solo hay que esperar (loader) cuando se edita, porque hay que traer el pais
  const [cargando, setCargando] = useState(esEdicion)
  const [guardando, setGuardando] = useState(false)
  const [errorCarga, setErrorCarga] = useState('')

  const [pais, setPais] = useState({
    Nombre_Pais: '',
    Nacionalidad: '',
    Estado: 1,
  })

  // OBTENER EL PAIS CUANDO SE EDITA

  useEffect(() => {
    if (!esEdicion) return

    getPais(id)
      .then((res) => {
        if (!res.ok) {
          setErrorCarga(res.mensaje)
          return
        }

        // Solo se copian los campos que usa el formulario
        setPais({
          Nombre_Pais: res.datos.Nombre_Pais,
          Nacionalidad: res.datos.Nacionalidad,
          Estado: res.datos.Estado,
        })
      })
      .catch(() => setErrorCarga('No fue posible conectar con el servidor.'))
      .finally(() => setCargando(false))
  }, [id, esEdicion])

  // CAMBIOS EN LOS CAMPOS

  const handleChange = (e) => {
    const { name, value } = e.target

    setPais((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  // GUARDAR PAIS

  const handleSubmit = (e) => {
    e.preventDefault()

    const peticionPais = {
      Nombre_Pais: pais.Nombre_Pais.trim(),
      Nacionalidad: pais.Nacionalidad.trim(),
      Estado: Number(pais.Estado),
    }

    // Solo UNA peticion: PUT si se esta editando, POST si se esta creando

    const peticion = esEdicion ? putPais(id, peticionPais) : postPais(peticionPais)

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
      navigate('/panel/paises')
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
        <HotelLoader message="Cargando información del país..." />
      ) : (
        <HotelForm
          title={esEdicion ? 'Editar país' : 'Crear país'}
          subtitle={
            esEdicion
              ? 'Modifique la información del país.'
              : 'Complete la información del nuevo país.'
          }
          icon={<CIcon icon={cilGlobeAlt} size="xl" />}
          onSubmit={handleSubmit}
          onCancel={() => navigate('/panel/paises')}
          submitText="Guardar"
          loading={guardando}
          disabled={bloqueado}
          className="mb-4"
        >
          <CRow className="g-4">
            {/* NOMBRE DEL PAIS */}

            <CCol md={6}>
              <HotelInput
                type="text"
                name="Nombre_Pais"
                label="Nombre del país"
                placeholder="Honduras"
                maxLength={100}
                required
                disabled={bloqueado}
                value={pais.Nombre_Pais}
                onChange={handleChange}
              />
            </CCol>

            {/* NACIONALIDAD */}

            <CCol md={6}>
              <HotelInput
                type="text"
                name="Nacionalidad"
                label="Nacionalidad"
                placeholder="Hondureña"
                maxLength={100}
                required
                disabled={bloqueado}
                value={pais.Nacionalidad}
                onChange={handleChange}
              />
            </CCol>

            {/* ESTADO (solo al editar) */}

            {esEdicion && (
              <CCol xs={12}>
                <HotelSwitch
                  label="Estado"
                  name="Estado"
                  helpText="Si el país queda inactivo, ya no se podrá asignar a los clientes."
                  disabled={bloqueado}
                  checked={Number(pais.Estado) === 1}
                  onChange={(e) =>
                    setPais((prev) => ({ ...prev, Estado: e.target.checked ? 1 : 0 }))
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

export default FormPais
