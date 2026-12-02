import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { CRow, CCol } from '@coreui/react'

import CIcon from '@coreui/icons-react'
import { cilRestaurant } from '@coreui/icons'

import {
  postServicioAdicional,
  getServicioAdicional,
  putServicioAdicional,
  getCategoriasServicios,
} from '../../service/api'

import {
  HotelForm,
  HotelInput,
  HotelSelect,
  HotelAlert,
  HotelLoader,
  HotelResultModal,
} from '../../components/hotel'

const FormServicioAdicional = () => {
  const navigate = useNavigate()
  const { id } = useParams()

  const esEdicion = id !== undefined

  // RESULTADO DE LA PETICION: null = sin mostrar, { ok, mensaje } = mostrar modal
  const [resultado, setResultado] = useState(null)
  const [cargando, setCargando] = useState(esEdicion)
  const [guardando, setGuardando] = useState(false)
  const [errorCarga, setErrorCarga] = useState('')

  const [categorias, setCategorias] = useState([])

  const [servicio, setServicio] = useState({
    Nombre_servicio: '',
    ID_Categoria: '',
    Precio_Unitario: '',
  })

  // OBTENER CATEGORIAS PARA EL SELECT

  useEffect(() => {
    getCategoriasServicios()
      .then((res) => {
        if (!res.ok) {
          setErrorCarga(res.mensaje)
          return
        }
        setCategorias(res.datos)
      })
      .catch(() => setErrorCarga('No fue posible conectar con el servidor.'))
  }, [])

  // OBTENER EL SERVICIO CUANDO SE EDITA

  useEffect(() => {
    if (!esEdicion) return

    getServicioAdicional(id)
      .then((res) => {
        if (!res.ok) {
          setErrorCarga(res.mensaje)
          return
        }

        setServicio({
          Nombre_servicio: res.datos.Nombre_servicio,
          ID_Categoria: res.datos.ID_Categoria,
          Precio_Unitario: res.datos.Precio_Unitario,
        })
      })
      .catch(() => setErrorCarga('No fue posible conectar con el servidor.'))
      .finally(() => setCargando(false))
  }, [id, esEdicion])

  // CAMBIOS EN LOS CAMPOS

  const handleChange = (e) => {
    const { name, value } = e.target

    setServicio((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  // GUARDAR SERVICIO

  const handleSubmit = (e) => {
    e.preventDefault()

    const peticionServicio = {
      Nombre_servicio: servicio.Nombre_servicio.trim(),
      ID_Categoria: Number(servicio.ID_Categoria),
      Precio_Unitario: Number(servicio.Precio_Unitario),
    }

    const peticion = esEdicion
      ? putServicioAdicional(id, peticionServicio)
      : postServicioAdicional(peticionServicio)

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

  // CERRAR EL MODAL: si salio bien se regresa, si fallo se queda para corregir

  const cerrarModal = () => {
    const exito = resultado?.ok

    setResultado(null)

    if (exito) {
      navigate('/panel/serviciosadicionales')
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
        <HotelLoader message="Cargando información del servicio..." />
      ) : (
        <HotelForm
          title={esEdicion ? 'Editar servicio' : 'Crear servicio'}
          subtitle={
            esEdicion
              ? 'Modifique la información del servicio.'
              : 'Complete la información del nuevo servicio. El código se genera solo.'
          }
          icon={<CIcon icon={cilRestaurant} size="xl" />}
          onSubmit={handleSubmit}
          onCancel={() => navigate('/panel/serviciosadicionales')}
          submitText="Guardar"
          loading={guardando}
          disabled={bloqueado}
          className="mb-4"
        >
          <CRow className="g-4">
            {/* NOMBRE DEL SERVICIO */}

            <CCol xs={12}>
              <HotelInput
                type="text"
                name="Nombre_servicio"
                label="Nombre del servicio"
                placeholder="Club sándwich"
                maxLength={100}
                required
                disabled={bloqueado}
                value={servicio.Nombre_servicio}
                onChange={handleChange}
              />
            </CCol>

            {/* CATEGORIA */}

            <CCol md={6}>
              <HotelSelect
                label="Categoría"
                name="ID_Categoria"
                required
                disabled={bloqueado}
                value={servicio.ID_Categoria}
                onChange={handleChange}
              >
                <option value="" disabled>
                  Seleccione la categoría
                </option>

                {categorias.map((c) => (
                  <option key={c.ID_Categoria_Servicio} value={c.ID_Categoria_Servicio}>
                    {c.Nombre_Categoria}
                    {Number(c.Estado) === 1 ? '' : ' (inactiva)'}
                  </option>
                ))}
              </HotelSelect>
            </CCol>

            {/* PRECIO UNITARIO */}

            <CCol md={6}>
              <HotelInput
                type="number"
                name="Precio_Unitario"
                label="Precio unitario (L)"
                placeholder="250.00"
                min={0.01}
                step={0.01}
                required
                disabled={bloqueado}
                value={servicio.Precio_Unitario}
                onChange={handleChange}
              />
            </CCol>
          </CRow>
        </HotelForm>
      )}
    </>
  )
}

export default FormServicioAdicional
