import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { CRow, CCol } from '@coreui/react'

import CIcon from '@coreui/icons-react'
import { cilBriefcase } from '@coreui/icons'

import { postCargos, getCargo, putCargo } from '../../service/api'

import {
  HotelForm,
  HotelInput,
  HotelTextarea,
  HotelAlert,
  HotelLoader,
  HotelResultModal,
} from '../../components/hotel'

const FormCargo = () => {
  const navigate = useNavigate()
  const { id } = useParams()

  const esEdicion = id !== undefined

  // RESULTADO DE LA PETICION: null = sin mostrar, { ok, mensaje } = mostrar modal
  const [resultado, setResultado] = useState(null)
  // Solo hay que esperar (loader) cuando se edita, porque hay que traer el cargo
  const [cargando, setCargando] = useState(esEdicion)
  const [guardando, setGuardando] = useState(false)
  const [errorCarga, setErrorCarga] = useState('')

  const [cargo, setCargo] = useState({
    Nombre_Cargo: '',
    Descripcion: '',
    Salario_Base: '',
  })

  // OBTENER EL CARGO CUANDO SE EDITA

  useEffect(() => {
    if (!esEdicion) return

    getCargo(id)
      .then((res) => {
        if (!res.ok) {
          setErrorCarga(res.mensaje)
          return
        }

        // Solo se copian los campos que usa el formulario
        setCargo({
          Nombre_Cargo: res.datos.Nombre_Cargo,
          Descripcion: res.datos.Descripcion,
          Salario_Base: res.datos.Salario_Base,
        })
      })
      .catch(() => setErrorCarga('No fue posible conectar con el servidor.'))
      .finally(() => setCargando(false))
  }, [id, esEdicion])

  // CAMBIOS EN LOS CAMPOS

  const handleChange = (e) => {
    const { name, value } = e.target

    setCargo((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  // GUARDAR CARGO

  const handleSubmit = (e) => {
    e.preventDefault()

    const peticionCargo = {
      Nombre_Cargo: cargo.Nombre_Cargo.trim(),
      Descripcion: cargo.Descripcion.trim(),
      Salario_Base: Number(cargo.Salario_Base),
    }

    // Solo UNA peticion: PUT si se esta editando, POST si se esta creando

    const peticion = esEdicion ? putCargo(id, peticionCargo) : postCargos(peticionCargo)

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
      navigate('/panel/cargos')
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
        <HotelLoader message="Cargando información del cargo..." />
      ) : (
        <HotelForm
          title={esEdicion ? 'Editar cargo' : 'Crear cargo'}
          subtitle={
            esEdicion
              ? 'Modifique la información del cargo.'
              : 'Complete la información del nuevo cargo.'
          }
          icon={<CIcon icon={cilBriefcase} size="xl" />}
          onSubmit={handleSubmit}
          onCancel={() => navigate('/panel/cargos')}
          submitText="Guardar"
          loading={guardando}
          disabled={bloqueado}
          className="mb-4"
        >
          <CRow className="g-4">
            {/* NOMBRE DEL CARGO */}

            <CCol md={6}>
              <HotelInput
                type="text"
                name="Nombre_Cargo"
                label="Nombre del cargo"
                placeholder="Recepcionista"
                maxLength={100}
                required
                disabled={bloqueado}
                value={cargo.Nombre_Cargo}
                onChange={handleChange}
              />
            </CCol>

            {/* SALARIO BASE */}

            <CCol md={6}>
              <HotelInput
                type="number"
                name="Salario_Base"
                label="Salario base (L)"
                placeholder="15000.00"
                min={0.01}
                step={0.01}
                required
                disabled={bloqueado}
                value={cargo.Salario_Base}
                onChange={handleChange}
              />
            </CCol>

            {/* DESCRIPCION */}

            <CCol xs={12}>
              <HotelTextarea
                label="Descripción"
                rows={4}
                maxLength={500}
                placeholder="Atiende el registro de entrada y salida de los huéspedes"
                name="Descripcion"
                required
                disabled={bloqueado}
                value={cargo.Descripcion}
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

export default FormCargo
