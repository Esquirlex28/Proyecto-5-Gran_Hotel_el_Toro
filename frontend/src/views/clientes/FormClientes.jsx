import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { CRow, CCol } from '@coreui/react'

import CIcon from '@coreui/icons-react'
import { cilPeople } from '@coreui/icons'

import { getPaises, postClientes, getCliente, putCliente } from '../../service/api'

import {
  HotelForm,
  HotelInput,
  HotelSelect,
  HotelAlert,
  HotelLoader,
  HotelResultModal,
} from '../../components/hotel'

const FormClientes = () => {
  const navigate = useNavigate()
  const { id } = useParams()

  const esEdicion = id !== undefined

  // RESULTADO DE LA PETICION: null = sin mostrar, { ok, mensaje } = mostrar modal
  const [resultado, setResultado] = useState(null)
  // Solo hay que esperar (loader) cuando se edita, porque hay que traer el cliente
  const [cargando, setCargando] = useState(esEdicion)
  const [guardando, setGuardando] = useState(false)
  const [errorCarga, setErrorCarga] = useState('')

  const [paises, setPaises] = useState([])

  const [cliente, setCliente] = useState({
    Primer_Nombre: '',
    Segundo_Nombre: '',
    Primer_Apellido: '',
    Segundo_Apellido: '',
    DNI: '',
    Pasaporte: '',
    Correo: '',
    Telefono: '',
    FechaNacimiento: '',
    ID_Pais: '',
    Sexo: 1,
  })

  // OBTENER DATOS DESDE EL BACKEND

  useEffect(() => {
    // Paises activos para el select
    getPaises()
      .then((res) => {
        if (!res.ok) {
          setErrorCarga(res.mensaje)
          return
        }
        setPaises(res.datos)
      })
      .catch(() => setErrorCarga('No fue posible conectar con el servidor.'))

    if (esEdicion) {
      getCliente(id)
        .then((res) => {
          if (!res.ok) {
            setErrorCarga(res.mensaje)
            return
          }

          // Solo se copian los campos que usa el formulario.
          // Los campos opcionales pueden venir NULL de la base: se cambian por ''
          setCliente({
            Primer_Nombre: res.datos.Primer_Nombre,
            Segundo_Nombre: res.datos.Segundo_Nombre ?? '',
            Primer_Apellido: res.datos.Primer_Apellido,
            Segundo_Apellido: res.datos.Segundo_Apellido ?? '',
            DNI: res.datos.DNI ?? '',
            Pasaporte: res.datos.Pasaporte ?? '',
            Correo: res.datos.Correo,
            Telefono: res.datos.Telefono,
            // La base devuelve "1985-03-12T06:00:00.000Z" y el input necesita "1985-03-12"
            FechaNacimiento: String(res.datos.FechaNacimiento).slice(0, 10),
            ID_Pais: res.datos.ID_Pais,
            Sexo: res.datos.Sexo,
          })
        })
        .catch(() => setErrorCarga('No fue posible conectar con el servidor.'))
        .finally(() => setCargando(false))
    }
  }, [id, esEdicion])

  // CAMBIOS EN LOS CAMPOS

  const handleChange = (e) => {
    const { name, value } = e.target

    setCliente((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  // GUARDAR CLIENTE

  const handleSubmit = (e) => {
    e.preventDefault()

    const peticionCliente = {
      Primer_Nombre: cliente.Primer_Nombre.trim(),
      Segundo_Nombre: cliente.Segundo_Nombre.trim(),
      Primer_Apellido: cliente.Primer_Apellido.trim(),
      Segundo_Apellido: cliente.Segundo_Apellido.trim(),
      DNI: cliente.DNI.trim(),
      Pasaporte: cliente.Pasaporte.trim(),
      Correo: cliente.Correo.trim(),
      Telefono: cliente.Telefono.trim(),
      FechaNacimiento: cliente.FechaNacimiento,
      ID_Pais: Number(cliente.ID_Pais),
      Sexo: Number(cliente.Sexo),
    }

    // Solo UNA peticion: PUT si se esta editando, POST si se esta creando

    const peticion = esEdicion ? putCliente(id, peticionCliente) : postClientes(peticionCliente)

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
      navigate('/panel/clientes')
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
        <HotelLoader message="Cargando información del cliente..." />
      ) : (
        <HotelForm
          title={esEdicion ? 'Editar cliente' : 'Crear cliente'}
          subtitle={
            esEdicion
              ? 'Modifique la información del cliente.'
              : 'Complete la información del nuevo cliente.'
          }
          icon={<CIcon icon={cilPeople} size="xl" />}
          onSubmit={handleSubmit}
          onCancel={() => navigate('/panel/clientes')}
          submitText="Guardar"
          loading={guardando}
          disabled={bloqueado}
          className="mb-4"
        >
          <CRow className="g-4">
            {/* NOMBRES */}

            <CCol md={6}>
              <HotelInput
                type="text"
                name="Primer_Nombre"
                label="Primer nombre"
                placeholder="Juan"
                maxLength={100}
                required
                disabled={bloqueado}
                value={cliente.Primer_Nombre}
                onChange={handleChange}
              />
            </CCol>

            <CCol md={6}>
              <HotelInput
                type="text"
                name="Segundo_Nombre"
                label="Segundo nombre"
                placeholder="Carlos (opcional)"
                maxLength={100}
                disabled={bloqueado}
                value={cliente.Segundo_Nombre}
                onChange={handleChange}
              />
            </CCol>

            {/* APELLIDOS */}

            <CCol md={6}>
              <HotelInput
                type="text"
                name="Primer_Apellido"
                label="Primer apellido"
                placeholder="Pérez"
                maxLength={100}
                required
                disabled={bloqueado}
                value={cliente.Primer_Apellido}
                onChange={handleChange}
              />
            </CCol>

            <CCol md={6}>
              <HotelInput
                type="text"
                name="Segundo_Apellido"
                label="Segundo apellido"
                placeholder="López (opcional)"
                maxLength={100}
                disabled={bloqueado}
                value={cliente.Segundo_Apellido}
                onChange={handleChange}
              />
            </CCol>

            {/* DOCUMENTO: DNI o Pasaporte (al menos uno) */}

            <CCol md={6}>
              <HotelInput
                type="text"
                name="DNI"
                label="DNI"
                placeholder="0801198512345"
                helpText="13 dígitos sin guiones. Llene el DNI o el pasaporte."
                maxLength={13}
                pattern="[0-9]{13}"
                title="El DNI debe tener 13 dígitos"
                disabled={bloqueado || cliente.Pasaporte.trim() !== ''}
                value={cliente.DNI}
                onChange={handleChange}
              />
            </CCol>

            <CCol md={6}>
              <HotelInput
                type="text"
                name="Pasaporte"
                label="Pasaporte"
                placeholder="US5566778"
                helpText="Para clientes extranjeros."
                maxLength={30}
                disabled={bloqueado || cliente.DNI.trim() !== ''}
                value={cliente.Pasaporte}
                onChange={handleChange}
              />
            </CCol>

            {/* CONTACTO */}

            <CCol md={6}>
              <HotelInput
                type="email"
                name="Correo"
                label="Correo electrónico"
                placeholder="juan.perez@correo.com"
                maxLength={100}
                required
                disabled={bloqueado}
                value={cliente.Correo}
                onChange={handleChange}
              />
            </CCol>

            <CCol md={6}>
              <HotelInput
                type="tel"
                name="Telefono"
                label="Teléfono"
                placeholder="+504 9876-5432"
                maxLength={20}
                required
                disabled={bloqueado}
                value={cliente.Telefono}
                onChange={handleChange}
              />
            </CCol>

            {/* FECHA, PAIS Y SEXO */}

            <CCol md={4}>
              <HotelInput
                type="date"
                name="FechaNacimiento"
                label="Fecha de nacimiento"
                required
                disabled={bloqueado}
                value={cliente.FechaNacimiento}
                onChange={handleChange}
              />
            </CCol>

            <CCol md={4}>
              <HotelSelect
                label="País"
                name="ID_Pais"
                required
                disabled={bloqueado}
                value={cliente.ID_Pais}
                onChange={handleChange}
              >
                <option value="" disabled>
                  Seleccione el país
                </option>

                {paises.map((p) => (
                  <option key={p.ID_Pais} value={p.ID_Pais}>
                    {p.Nombre_Pais}
                  </option>
                ))}
              </HotelSelect>
            </CCol>

            <CCol md={4}>
              <HotelSelect
                label="Sexo"
                name="Sexo"
                required
                disabled={bloqueado}
                value={cliente.Sexo}
                onChange={handleChange}
              >
                <option value={1}>Masculino</option>
                <option value={2}>Femenino</option>
              </HotelSelect>
            </CCol>
          </CRow>
        </HotelForm>
      )}
    </>
  )
}

export default FormClientes
