import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { CRow, CCol } from '@coreui/react'

import CIcon from '@coreui/icons-react'
import { cilBed, cilCheckCircle, cilWarning } from '@coreui/icons'

import {
  HotelForm,
  HotelInput,
  HotelSelect,
  HotelTextarea,
  HotelAlert,
  HotelLoader,
  HotelModal,
  HotelButton,
} from '../../components/hotel'

import {
  postHabitacion,
  getTiposHabitacion,
  getPisos,
  getEstadosHabitacion,
  getHabitacion,
  putHabitacion,
} from '../../service/api'

const FormHabitacion = () => {
  const navigate = useNavigate()
  const { id } = useParams()

  const esEdicion = id !== undefined

  const rutaRegreso = esEdicion ? `/panel/habitaciones/${id}` : '/panel/habitaciones'

  // RESULTADO DE LA PETICION: null = sin mostrar, { ok, mensaje } = mostrar modal
  const [resultado, setResultado] = useState(null)
  // Solo hay que esperar (loader) cuando se edita, porque hay que traer la habitacion
  const [cargando, setCargando] = useState(esEdicion)
  const [guardando, setGuardando] = useState(false)
  const [errorCarga, setErrorCarga] = useState('')

  const [tiposHabitacion, setTiposHabitacion] = useState([])
  const [pisos, setPisos] = useState([])
  const [estadosHabitacion, setEstadosHabitacion] = useState([])

  const [habitacion, setHabitacion] = useState({
    Numero_Habitacion: '',
    ID_Tipo_Habitacion: '',
    Tipo_Vista: '',
    ID_Piso: '',
    ID_Estado_Habitacion: '',
  })

  // OBTENER DATOS DESDE EL BACKEND

  useEffect(() => {
    getPisos()
      .then((res) => {
        if (!res.ok) {
          setErrorCarga(res.mensaje)
          return
        }
        setPisos(res.datos)
      })
      .catch(() => setErrorCarga('No fue posible conectar con el servidor.'))

    getTiposHabitacion()
      .then((res) => {
        if (!res.ok) {
          setErrorCarga(res.mensaje)
          return
        }
        setTiposHabitacion(res.datos)
      })
      .catch(() => setErrorCarga('No fue posible conectar con el servidor.'))

    getEstadosHabitacion()
      .then((res) => {
        if (!res.ok) {
          setErrorCarga(res.mensaje)
          return
        }
        setEstadosHabitacion(res.datos)
      })
      .catch(() => setErrorCarga('No fue posible conectar con el servidor.'))

    if (esEdicion) {
      // EN EDICION SE ESPERA A QUE LLEGUE LA HABITACION ANTES DE QUITAR EL LOADER

      getHabitacion(id)
        .then((res) => {
          if (!res.ok) {
            setErrorCarga(res.mensaje)
            return
          }

          // Solo se copian los campos que usa el formulario
          setHabitacion({
            Numero_Habitacion: res.datos.Numero_Habitacion,
            ID_Tipo_Habitacion: res.datos.ID_Tipo_Habitacion,
            Tipo_Vista: res.datos.Tipo_Vista,
            // La vista no trae ID_Piso, solo el nombre: el ID se busca abajo (idPiso)
            ID_Piso: '',
            Nombre_Piso: res.datos.Nombre_Piso,
            ID_Estado_Habitacion: res.datos.ID_Estado_Habitacion,
          })
        })
        .catch(() => setErrorCarga('No fue posible conectar con el servidor.'))
        .finally(() => setCargando(false))
    }
  }, [id, esEdicion])

  // CAMBIOS EN LOS CAMPOS

  const handleChange = (e) => {
    const { name, value } = e.target

    setHabitacion((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  // ID DEL PISO
  // Si el usuario eligio un piso en el select se usa ese.
  // Si no (edicion recien cargada), se busca en la lista de pisos el que tenga el mismo nombre.

  const idPiso =
    habitacion.ID_Piso || pisos.find((p) => p.Nombre_Piso === habitacion.Nombre_Piso)?.ID_Piso || ''

  // GUARDAR HABITACION
  const handleSubmit = (e) => {
    e.preventDefault()

    const peticionHabitacion = {
      // Se manda como texto porque el backend le aplica .trim() (en la BD es INT y MySQL lo convierte)
      Numero_Habitacion: String(habitacion.Numero_Habitacion),
      ID_Tipo_Habitacion: Number(habitacion.ID_Tipo_Habitacion),
      ID_Piso: Number(idPiso),
      ID_Estado_Habitacion: Number(habitacion.ID_Estado_Habitacion),
      Tipo_Vista: habitacion.Tipo_Vista,
    }

    // Solo UNA peticion: PUT si se esta editando, POST si se esta creando

    const peticion = esEdicion
      ? putHabitacion(id, peticionHabitacion)
      : postHabitacion(peticionHabitacion)

    setGuardando(true)
    console.log(peticionHabitacion)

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
      navigate(rutaRegreso)
    }
  }

  const bloqueado = guardando || Boolean(errorCarga)

  return (
    <>
      {/* MODAL CON EL RESULTADO DE LA PETICION */}

      <HotelModal
        visible={resultado !== null}
        onClose={cerrarModal}
        title={resultado?.ok ? 'Operación exitosa' : 'Error'}
        icon={
          <CIcon
            icon={resultado?.ok ? cilCheckCircle : cilWarning}
            size="xl"
            className={resultado?.ok ? 'text-success' : 'text-danger'}
          />
        }
        footer={
          <HotelButton color={resultado?.ok ? 'success' : 'danger'} onClick={cerrarModal}>
            Aceptar
          </HotelButton>
        }
      >
        {resultado?.mensaje}
      </HotelModal>

      {/* ERROR AL CARGAR LOS DATOS */}

      {errorCarga && (
        <HotelAlert color="danger" title="Error de conexión" className="mb-4">
          {errorCarga}
        </HotelAlert>
      )}

      {/* INDICADOR DE CARGA */}

      {cargando ? (
        <HotelLoader message="Cargando información del formulario..." />
      ) : (
        <HotelForm
          title={esEdicion ? 'Editar habitación' : 'Crear habitación'}
          subtitle={
            esEdicion
              ? 'Modifique la información de la habitación.'
              : 'Complete la información de la nueva habitación.'
          }
          icon={<CIcon icon={cilBed} size="xl" />}

          onCancel={() => navigate(rutaRegreso)}
          submitText="Guardar"
          onSubmit={handleSubmit}
          loading={guardando}
          disabled={bloqueado}
          className="mb-4"
        >
          <CRow className="g-4">
            {/* NUMERO DE HABITACION */}

            <CCol md={6}>
              <HotelInput
                type="number"
                name="Numero_Habitacion"
                label="Número de habitación"
                placeholder="204"
                required
                min={0}
                disabled={bloqueado}
                value={habitacion.Numero_Habitacion}
                onChange={handleChange}
              />
            </CCol>

            {/* TIPO DE HABITACION */}

            <CCol md={6}>
              <HotelSelect
                label="Tipo de habitación"
                name="ID_Tipo_Habitacion"
                required
                disabled={bloqueado}
                value={habitacion.ID_Tipo_Habitacion}
                onChange={handleChange}
              >
                <option value="" disabled>
                  Seleccione el tipo de habitación
                </option>

                {tiposHabitacion.map((th) => (
                  <option key={th.ID_Tipo_Habitacion} value={th.ID_Tipo_Habitacion}>
                    {th.Nombre_Tipo}
                  </option>
                ))}
              </HotelSelect>
            </CCol>

            {/* TIPO DE VISTAS */}

            <CCol xs={12}>
              <HotelTextarea
                label="Tipo de vistas"
                rows={5}
                name="Tipo_Vista"
                placeholder="Describa las vistas de la habitación..."
                helpText="Descripción de las vistas en 15-20 palabras."
                maxLength={500}
                required
                disabled={bloqueado}
                value={habitacion.Tipo_Vista}
                onChange={handleChange}
                showCount
              />
            </CCol>

            {/* PISO DE LA HABITACION */}

            <CCol md={6}>
              <HotelSelect
                label="Piso de la habitación"
                name="ID_Piso"
                required
                disabled={bloqueado}
                value={idPiso}
                onChange={handleChange}
              >
                <option value="" disabled>
                  Seleccione el piso
                </option>

                {pisos.map((ph) => (
                  <option key={ph.ID_Piso} value={ph.ID_Piso}>
                    {ph.Nombre_Piso}
                  </option>
                ))}
              </HotelSelect>
            </CCol>

            {/* ESTADO DE LA HABITACION */}

            <CCol md={6}>
              <HotelSelect
                label="Estado de la habitación"
                name="ID_Estado_Habitacion"
                required
                disabled={bloqueado}
                value={habitacion.ID_Estado_Habitacion}
                onChange={handleChange}
              >
                <option value="" disabled>
                  Seleccione el estado
                </option>

                {estadosHabitacion.map((eh) => (
                  <option key={eh.ID_Estado_Habitacion} value={eh.ID_Estado_Habitacion}>
                    {eh.Nombre_Estado}
                  </option>
                ))}
              </HotelSelect>
            </CCol>
          </CRow>
        </HotelForm>
      )}
    </>
  )
}

export default FormHabitacion
