import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CRow, CCol } from '@coreui/react'

import CIcon from '@coreui/icons-react'
import { cilUserPlus } from '@coreui/icons'

import { getPaises, postRegistroCliente } from '../../../service/api'

import {
  HotelAuthLayout,
  HotelForm,
  HotelInput,
  HotelSelect,
  HotelPasswordInput,
  HotelAlert,
  HotelResultModal,
} from '../../../components/hotel'

const RegistroCliente = () => {
  const navigate = useNavigate()

  const [resultado, setResultado] = useState(null)
  const [guardando, setGuardando] = useState(false)
  const [errorCarga, setErrorCarga] = useState('')

  const [paises, setPaises] = useState([])

  // Mismos campos que el formulario de clientes del panel, mas la cuenta web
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
    Usuario: '',
    Password: '',
    ConfirmarPassword: '',
  })

  useEffect(() => {
    getPaises()
      .then((res) => {
        if (!res.ok) {
          setErrorCarga(res.mensaje)
          return
        }
        setPaises(res.datos)
      })
      .catch(() => setErrorCarga('No fue posible conectar con el servidor.'))
  }, [])

  const handleChange = (e) => {
    const { name, value } = e.target

    setCliente((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    if (cliente.Password !== cliente.ConfirmarPassword) {
      setResultado({ ok: false, mensaje: 'Las contraseñas no coinciden.' })
      return
    }

    setGuardando(true)

    postRegistroCliente({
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
      Usuario: cliente.Usuario.trim(),
      Password: cliente.Password,
    })
      .then((res) => {
        setResultado({
          ok: Boolean(res.ok),
          mensaje: res.ok
            ? 'Cuenta creada. Ahora puede iniciar sesión con su usuario y contraseña.'
            : res.mensaje || 'No fue posible crear la cuenta.',
        })
      })
      .catch(() => setResultado({ ok: false, mensaje: 'No fue posible conectar con el servidor.' }))
      .finally(() => setGuardando(false))
  }

  // Si salio bien se va al login; si fallo se queda para corregir
  const cerrarModal = () => {
    const exito = resultado?.ok

    setResultado(null)

    if (exito) {
      navigate('/login-cliente')
    }
  }

  const bloqueado = guardando || Boolean(errorCarga)

  return (
    <HotelAuthLayout maxWidth={760}>
      <HotelResultModal resultado={resultado} onClose={cerrarModal} />

      {errorCarga && (
        <HotelAlert color="danger" title="Error de conexión" className="mb-4">
          {errorCarga}
        </HotelAlert>
      )}

      <HotelForm
        title="Crear cuenta"
        subtitle="Regístrese para hacer sus reservaciones en línea."
        icon={<CIcon icon={cilUserPlus} size="xl" />}
        onSubmit={handleSubmit}
        onCancel={() => navigate('/login-cliente')}
        submitText="Crear cuenta"
        cancelText="Ya tengo cuenta"
        loading={guardando}
        disabled={bloqueado}
      >
        <CRow className="g-4">
          <CCol xs={12}>
            <h6 className="mb-0 text-body-secondary text-uppercase small fw-semibold">
              Datos personales
            </h6>
          </CCol>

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

          <CCol xs={12}>
            <h6 className="mt-2 mb-0 text-body-secondary text-uppercase small fw-semibold">
              Documento y contacto
            </h6>
          </CCol>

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

          <CCol xs={12}>
            <h6 className="mt-2 mb-0 text-body-secondary text-uppercase small fw-semibold">
              Cuenta
            </h6>
          </CCol>

          <CCol md={4}>
            <HotelInput
              type="text"
              name="Usuario"
              label="Usuario"
              placeholder="juanperez"
              maxLength={50}
              autoComplete="username"
              required
              disabled={bloqueado}
              value={cliente.Usuario}
              onChange={handleChange}
            />
          </CCol>

          <CCol md={4}>
            <HotelPasswordInput
              name="Password"
              label="Contraseña"
              autoComplete="new-password"
              required
              disabled={bloqueado}
              value={cliente.Password}
              onChange={handleChange}
            />
          </CCol>

          <CCol md={4}>
            <HotelPasswordInput
              name="ConfirmarPassword"
              label="Confirmar contraseña"
              autoComplete="new-password"
              required
              disabled={bloqueado}
              value={cliente.ConfirmarPassword}
              onChange={handleChange}
            />
          </CCol>
        </CRow>
      </HotelForm>
    </HotelAuthLayout>
  )
}

export default RegistroCliente
