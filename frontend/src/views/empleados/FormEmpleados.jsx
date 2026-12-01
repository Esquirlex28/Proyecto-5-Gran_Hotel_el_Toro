import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { CRow, CCol } from '@coreui/react'

import CIcon from '@coreui/icons-react'
import { cilContact } from '@coreui/icons'

import {
  getCargos,
  getUsuariosEmpleado,
  getEmpleado,
  postEmpleados,
  putEmpleado,
  postUsuarioEmpleado,
} from '../../service/api'

import {
  HotelForm,
  HotelInput,
  HotelPasswordInput,
  HotelSelect,
  HotelSwitch,
  HotelAlert,
  HotelLoader,
  HotelResultModal,
} from '../../components/hotel'

import generarUsuario from './generarUsuario'

const FormEmpleados = () => {
  const navigate = useNavigate()
  const { id } = useParams()

  const esEdicion = id !== undefined

  // RESULTADO DE LA PETICION: null = sin mostrar, { ok, mensaje } = mostrar modal
  const [resultado, setResultado] = useState(null)
  // Solo hay que esperar (loader) cuando se edita, porque hay que traer el empleado
  const [cargando, setCargando] = useState(esEdicion)
  const [guardando, setGuardando] = useState(false)
  const [errorCarga, setErrorCarga] = useState('')

  const [cargos, setCargos] = useState([])

  // Usuarios que ya existen en la base (para no repetir al generar el nuevo)
  const [usuariosExistentes, setUsuariosExistentes] = useState([])

  const [empleado, setEmpleado] = useState({
    Primer_Nombre: '',
    Segundo_Nombre: '',
    Primer_Apellido: '',
    Segundo_Apellido: '',
    DNI: '',
    Correo: '',
    Telefono: '',
    FechaNacimiento: '',
    Sexo: 1,
    ID_Cargo: '',
    Salario: '',
    Estado: 1,
    Usuario: '', // solo se usa al editar, para mostrar el usuario que ya tiene
  })

  // La contraseña va aparte porque solo se usa al crear
  const [password, setPassword] = useState('')

  // OBTENER DATOS DESDE EL BACKEND

  useEffect(() => {
    getCargos()
      .then((res) => {
        if (!res.ok) {
          setErrorCarga(res.mensaje)
          return
        }
        setCargos(res.datos)
      })
      .catch(() => setErrorCarga('No fue posible conectar con el servidor.'))

    if (esEdicion) {
      getEmpleado(id)
        .then((res) => {
          if (!res.ok) {
            setErrorCarga(res.mensaje)
            return
          }

          // Solo se copian los campos que usa el formulario.
          // Los campos opcionales pueden venir NULL de la base: se cambian por ''
          setEmpleado({
            Primer_Nombre: res.datos.Primer_Nombre,
            Segundo_Nombre: res.datos.Segundo_Nombre ?? '',
            Primer_Apellido: res.datos.Primer_Apellido,
            Segundo_Apellido: res.datos.Segundo_Apellido ?? '',
            DNI: res.datos.DNI,
            Correo: res.datos.Correo,
            Telefono: res.datos.Telefono,
            // La base devuelve "1975-04-10T06:00:00.000Z" y el input necesita "1975-04-10"
            FechaNacimiento: String(res.datos.FechaNacimiento).slice(0, 10),
            Sexo: res.datos.Sexo,
            ID_Cargo: res.datos.ID_Cargo,
            Salario: res.datos.Salario,
            Estado: res.datos.Estado,
            Usuario: res.datos.Usuario ?? '',
          })
        })
        .catch(() => setErrorCarga('No fue posible conectar con el servidor.'))
        .finally(() => setCargando(false))
    } else {
      // Al crear se necesitan los usuarios existentes para generar uno que no se repita
      getUsuariosEmpleado()
        .then((res) => {
          if (!res.ok) {
            setErrorCarga(res.mensaje)
            return
          }
          setUsuariosExistentes(res.datos.map((u) => u.Usuario))
        })
        .catch(() => setErrorCarga('No fue posible conectar con el servidor.'))
    }
  }, [id, esEdicion])

  // USUARIO GENERADO AUTOMATICAMENTE (solo al crear)
  // Se recalcula cada vez que cambia el primer nombre o el primer apellido

  const usuarioGenerado = esEdicion
    ? empleado.Usuario
    : generarUsuario(empleado.Primer_Nombre, empleado.Primer_Apellido, usuariosExistentes)

  // CAMBIOS EN LOS CAMPOS

  const handleChange = (e) => {
    const { name, value } = e.target

    setEmpleado((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  // Al elegir un cargo, se sugiere su salario base como salario del empleado

  const handleCargoChange = (e) => {
    const idCargo = e.target.value
    const cargo = cargos.find((c) => String(c.ID_Cargo) === idCargo)

    setEmpleado((prev) => ({
      ...prev,
      ID_Cargo: idCargo,
      Salario: cargo ? cargo.Salario_Base : prev.Salario,
    }))
  }

  // GUARDAR EMPLEADO

  const handleSubmit = (e) => {
    e.preventDefault()

    const peticionEmpleado = {
      Primer_Nombre: empleado.Primer_Nombre.trim(),
      Segundo_Nombre: empleado.Segundo_Nombre.trim(),
      Primer_Apellido: empleado.Primer_Apellido.trim(),
      Segundo_Apellido: empleado.Segundo_Apellido.trim(),
      DNI: empleado.DNI.trim(),
      Correo: empleado.Correo.trim(),
      Telefono: empleado.Telefono.trim(),
      FechaNacimiento: empleado.FechaNacimiento,
      Sexo: Number(empleado.Sexo),
      ID_Cargo: Number(empleado.ID_Cargo),
      Salario: Number(empleado.Salario),
      Estado: Number(empleado.Estado),
    }

    setGuardando(true)

    if (esEdicion) {
      // EDITAR: solo se actualizan los datos del empleado (el usuario no cambia)

      putEmpleado(id, peticionEmpleado)
        .then((res) => {
          setResultado({
            ok: Boolean(res.ok),
            mensaje: res.mensaje || (res.ok ? 'Empleado actualizado.' : 'No fue posible guardar.'),
          })
        })
        .catch(() => {
          setResultado({ ok: false, mensaje: 'No fue posible conectar con el servidor.' })
        })
        .finally(() => setGuardando(false))

      return
    }

    // CREAR: son dos pasos
    // 1. Se crea el empleado (POST /empleados), que devuelve su id
    // 2. Con ese id se crea su usuario (POST /auth/empleados/registro)

    postEmpleados(peticionEmpleado)
      .then((res) => {
        if (!res.ok) {
          setResultado({ ok: false, mensaje: res.mensaje || 'No fue posible crear el empleado.' })
          return
        }

        // Paso 2: crear el usuario del empleado recien creado
        return postUsuarioEmpleado({
          ID_Empleado: res.id_empleado,
          Usuario: usuarioGenerado,
          Password: password,
        }).then((resUsuario) => {
          if (resUsuario.ok) {
            setResultado({
              ok: true,
              mensaje: `Empleado registrado correctamente. Su usuario es: ${usuarioGenerado}`,
            })
          } else {
            setResultado({
              ok: false,
              mensaje: `El empleado se creó, pero no su usuario: ${resUsuario.mensaje}`,
            })
          }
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
      navigate('/panel/empleados')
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
        <HotelLoader message="Cargando información del empleado..." />
      ) : (
        <HotelForm
          title={esEdicion ? 'Editar empleado' : 'Crear empleado'}
          subtitle={
            esEdicion
              ? 'Modifique la información del empleado.'
              : 'Complete la información del nuevo empleado. El usuario se genera automáticamente.'
          }
          icon={<CIcon icon={cilContact} size="xl" />}
          onSubmit={handleSubmit}
          onCancel={() => navigate('/panel/empleados')}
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
                value={empleado.Primer_Nombre}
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
                value={empleado.Segundo_Nombre}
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
                value={empleado.Primer_Apellido}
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
                value={empleado.Segundo_Apellido}
                onChange={handleChange}
              />
            </CCol>

            {/* DNI Y FECHA */}

            <CCol md={6}>
              <HotelInput
                type="text"
                name="DNI"
                label="DNI"
                placeholder="0801199012345"
                helpText="13 dígitos sin guiones."
                maxLength={13}
                pattern="[0-9]{13}"
                title="El DNI debe tener 13 dígitos"
                required
                disabled={bloqueado}
                value={empleado.DNI}
                onChange={handleChange}
              />
            </CCol>

            <CCol md={6}>
              <HotelInput
                type="date"
                name="FechaNacimiento"
                label="Fecha de nacimiento"
                required
                disabled={bloqueado}
                value={empleado.FechaNacimiento}
                onChange={handleChange}
              />
            </CCol>

            {/* CONTACTO */}

            <CCol md={6}>
              <HotelInput
                type="email"
                name="Correo"
                label="Correo electrónico"
                placeholder="juan.perez@hoteltoro.com"
                maxLength={100}
                required
                disabled={bloqueado}
                value={empleado.Correo}
                onChange={handleChange}
              />
            </CCol>

            <CCol md={6}>
              <HotelInput
                type="tel"
                name="Telefono"
                label="Teléfono"
                placeholder="+504 9911-0001"
                maxLength={20}
                required
                disabled={bloqueado}
                value={empleado.Telefono}
                onChange={handleChange}
              />
            </CCol>

            {/* CARGO, SALARIO Y SEXO */}

            <CCol md={4}>
              <HotelSelect
                label="Cargo"
                name="ID_Cargo"
                required
                disabled={bloqueado}
                value={empleado.ID_Cargo}
                onChange={handleCargoChange}
              >
                <option value="" disabled>
                  Seleccione un cargo
                </option>

                {cargos.map((c) => (
                  <option key={c.ID_Cargo} value={c.ID_Cargo}>
                    {c.Nombre_Cargo}
                  </option>
                ))}
              </HotelSelect>
            </CCol>

            <CCol md={4}>
              <HotelInput
                type="number"
                name="Salario"
                label="Salario (L)"
                placeholder="15000.00"
                helpText="Se sugiere el salario base del cargo."
                min={0.01}
                step={0.01}
                required
                disabled={bloqueado}
                value={empleado.Salario}
                onChange={handleChange}
              />
            </CCol>

            <CCol md={4}>
              <HotelSelect
                label="Sexo"
                name="Sexo"
                required
                disabled={bloqueado}
                value={empleado.Sexo}
                onChange={handleChange}
              >
                <option value={1}>Masculino</option>
                <option value={2}>Femenino</option>
              </HotelSelect>
            </CCol>

            {/* CREDENCIALES DE ACCESO */}

            <CCol xs={12}>
              <h2 className="h6 mb-0 mt-2">Credenciales de acceso</h2>
            </CCol>

            <CCol md={6}>
              <HotelInput
                type="text"
                label="Usuario"
                placeholder="Se genera con el nombre y el apellido"
                helpText={
                  esEdicion
                    ? 'El usuario no se puede cambiar.'
                    : 'Inicial del primer nombre + primer apellido. Si ya existe se le agrega un número.'
                }
                readOnly
                value={usuarioGenerado || (esEdicion ? 'Sin usuario' : '')}
              />
            </CCol>

            {/* CONTRASEÑA (solo al crear) */}

            {!esEdicion && (
              <CCol md={6}>
                <HotelPasswordInput
                  name="Password"
                  label="Contraseña"
                  helpText="Mínimo 6 caracteres."
                  autoComplete="new-password"
                  minLength={6}
                  required
                  disabled={bloqueado}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </CCol>
            )}

            {/* ESTADO (solo al editar) */}

            {esEdicion && (
              <CCol md={6}>
                <HotelSwitch
                  label="Estado"
                  name="Estado"
                  helpText="Un empleado inactivo no puede iniciar sesión."
                  disabled={bloqueado}
                  checked={Number(empleado.Estado) === 1}
                  onChange={(e) =>
                    setEmpleado((prev) => ({ ...prev, Estado: e.target.checked ? 1 : 0 }))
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

export default FormEmpleados
