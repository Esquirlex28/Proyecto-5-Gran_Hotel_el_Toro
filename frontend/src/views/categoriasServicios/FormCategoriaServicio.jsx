import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { CRow, CCol } from '@coreui/react'

import CIcon from '@coreui/icons-react'
import { cilList } from '@coreui/icons'

import {
  postCategoriaServicio,
  getCategoriaServicio,
  putCategoriaServicio,
} from '../../service/api'

import {
  HotelForm,
  HotelInput,
  HotelTextarea,
  HotelSwitch,
  HotelAlert,
  HotelLoader,
  HotelResultModal,
} from '../../components/hotel'

const FormCategoriaServicio = () => {
  const navigate = useNavigate()
  const { id } = useParams()

  const esEdicion = id !== undefined

  // RESULTADO DE LA PETICION: null = sin mostrar, { ok, mensaje } = mostrar modal
  const [resultado, setResultado] = useState(null)
  const [cargando, setCargando] = useState(esEdicion)
  const [guardando, setGuardando] = useState(false)
  const [errorCarga, setErrorCarga] = useState('')

  const [categoria, setCategoria] = useState({
    Nombre_Categoria: '',
    Descripcion: '',
    Estado: 1,
  })

  // OBTENER LA CATEGORIA CUANDO SE EDITA

  useEffect(() => {
    if (!esEdicion) return

    getCategoriaServicio(id)
      .then((res) => {
        if (!res.ok) {
          setErrorCarga(res.mensaje)
          return
        }

        setCategoria({
          Nombre_Categoria: res.datos.Nombre_Categoria,
          Descripcion: res.datos.Descripcion ?? '',
          Estado: res.datos.Estado,
        })
      })
      .catch(() => setErrorCarga('No fue posible conectar con el servidor.'))
      .finally(() => setCargando(false))
  }, [id, esEdicion])

  // CAMBIOS EN LOS CAMPOS

  const handleChange = (e) => {
    const { name, value } = e.target

    setCategoria((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  // GUARDAR CATEGORIA

  const handleSubmit = (e) => {
    e.preventDefault()

    const peticion = esEdicion
      ? putCategoriaServicio(id, {
          Nombre_Categoria: categoria.Nombre_Categoria.trim(),
          Descripcion: categoria.Descripcion.trim(),
          Estado: Number(categoria.Estado),
        })
      : postCategoriaServicio({
          Nombre_Categoria: categoria.Nombre_Categoria.trim(),
          Descripcion: categoria.Descripcion.trim(),
        })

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
      navigate('/panel/categoriasservicios')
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
        <HotelLoader message="Cargando información de la categoría..." />
      ) : (
        <HotelForm
          title={esEdicion ? 'Editar categoría' : 'Crear categoría'}
          subtitle={
            esEdicion
              ? 'Modifique la información de la categoría.'
              : 'Complete la información de la nueva categoría.'
          }
          icon={<CIcon icon={cilList} size="xl" />}
          onSubmit={handleSubmit}
          onCancel={() => navigate('/panel/categoriasservicios')}
          submitText="Guardar"
          loading={guardando}
          disabled={bloqueado}
          className="mb-4"
        >
          <CRow className="g-4">
            {/* NOMBRE DE LA CATEGORIA */}

            <CCol md={esEdicion ? 8 : 12}>
              <HotelInput
                type="text"
                name="Nombre_Categoria"
                label="Nombre de la categoría"
                placeholder="Room service"
                maxLength={100}
                required
                disabled={bloqueado}
                value={categoria.Nombre_Categoria}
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
                  checked={Number(categoria.Estado) === 1}
                  onChange={(e) =>
                    setCategoria((prev) => ({ ...prev, Estado: e.target.checked ? 1 : 0 }))
                  }
                />
              </CCol>
            )}

            {/* DESCRIPCION */}

            <CCol xs={12}>
              <HotelTextarea
                label="Descripción"
                rows={4}
                maxLength={500}
                placeholder="Pedidos de comida y bebida entregados en la habitación"
                name="Descripcion"
                disabled={bloqueado}
                value={categoria.Descripcion}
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

export default FormCategoriaServicio
