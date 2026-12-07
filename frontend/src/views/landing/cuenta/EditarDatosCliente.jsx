import React, { useState } from 'react'
import { CRow, CCol } from '@coreui/react'

import CIcon from '@coreui/icons-react'
import { cilUser } from '@coreui/icons'

import { HotelForm, HotelInput, HotelSelect, HotelResultModal } from '../../../components/hotel'

import { putCliente } from '../../../service/api'
import { guardarSesionCliente } from '../../../service/sesion'

const datosFormulario = (c) => ({
  Primer_Nombre: c.Primer_Nombre ?? '',
  Segundo_Nombre: c.Segundo_Nombre ?? '',
  Primer_Apellido: c.Primer_Apellido ?? '',
  Segundo_Apellido: c.Segundo_Apellido ?? '',
  DNI: c.DNI ?? '',
  Pasaporte: c.Pasaporte ?? '',
  Correo: c.Correo ?? '',
  Telefono: c.Telefono ?? '',
  FechaNacimiento: String(c.FechaNacimiento ?? '').slice(0, 10),
  ID_Pais: c.ID_Pais ?? '',
  Sexo: c.Sexo ?? 1,
})

const EditarDatosCliente = ({ cliente, paises = [], sesion, onCancel, onGuardado }) => {
  const [formulario, setFormulario] = useState(datosFormulario(cliente))
  const [guardando, setGuardando] = useState(false)
  const [resultado, setResultado] = useState(null)

  const handleChange = (e) => {
    const { name, value } = e.target

    setFormulario((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  // GUARDAR LOS DATOS

  const handleSubmit = (e) => {
    e.preventDefault()

    setGuardando(true)

    putCliente(cliente.ID_Huesped, {
      Primer_Nombre: formulario.Primer_Nombre.trim(),
      Segundo_Nombre: formulario.Segundo_Nombre.trim(),
      Primer_Apellido: formulario.Primer_Apellido.trim(),
      Segundo_Apellido: formulario.Segundo_Apellido.trim(),
      DNI: formulario.DNI.trim(),
      Pasaporte: formulario.Pasaporte.trim(),
      Correo: formulario.Correo.trim(),
      Telefono: formulario.Telefono.trim(),
      FechaNacimiento: formulario.FechaNacimiento,
      ID_Pais: Number(formulario.ID_Pais),
      Sexo: Number(formulario.Sexo),
    })
      .then((res) => {
        setResultado({
          ok: Boolean(res.ok),
          mensaje: res.mensaje || (res.ok ? 'Datos actualizados.' : 'No fue posible guardar.'),
        })

        if (res.ok) {
          guardarSesionCliente({
            ...sesion,
            nombre_completo: `${formulario.Primer_Nombre.trim()} ${formulario.Primer_Apellido.trim()}`,
            correo: formulario.Correo.trim(),
          })
        }
      })
      .catch(() => setResultado({ ok: false, mensaje: 'No fue posible conectar con el servidor.' }))
      .finally(() => setGuardando(false))
  }

  const cerrarModal = () => {
    const exito = resultado?.ok

    setResultado(null)

    if (exito) {
      onGuardado?.()
    }
  }

  return (
    <>
      <HotelResultModal resultado={resultado} onClose={cerrarModal} />

      <HotelForm
        title="Editar mis datos"
        subtitle="Actualice su información personal y de contacto."
        icon={<CIcon icon={cilUser} size="xl" />}
        onSubmit={handleSubmit}
        onCancel={onCancel}
        submitText="Guardar"
        loading={guardando}
        disabled={guardando}
      >
        <CRow className="g-4">
          <CCol md={6}>
            <HotelInput
              type="text"
              name="Primer_Nombre"
              label="Primer nombre"
              maxLength={100}
              required
              disabled={guardando}
              value={formulario.Primer_Nombre}
              onChange={handleChange}
            />
          </CCol>

          <CCol md={6}>
            <HotelInput
              type="text"
              name="Segundo_Nombre"
              label="Segundo nombre"
              placeholder="(opcional)"
              maxLength={100}
              disabled={guardando}
              value={formulario.Segundo_Nombre}
              onChange={handleChange}
            />
          </CCol>

          <CCol md={6}>
            <HotelInput
              type="text"
              name="Primer_Apellido"
              label="Primer apellido"
              maxLength={100}
              required
              disabled={guardando}
              value={formulario.Primer_Apellido}
              onChange={handleChange}
            />
          </CCol>

          <CCol md={6}>
            <HotelInput
              type="text"
              name="Segundo_Apellido"
              label="Segundo apellido"
              placeholder="(opcional)"
              maxLength={100}
              disabled={guardando}
              value={formulario.Segundo_Apellido}
              onChange={handleChange}
            />
          </CCol>

          <CCol md={4}>
            <HotelInput
              type="date"
              name="FechaNacimiento"
              label="Fecha de nacimiento"
              required
              disabled={guardando}
              value={formulario.FechaNacimiento}
              onChange={handleChange}
            />
          </CCol>

          <CCol md={4}>
            <HotelSelect
              label="Sexo"
              name="Sexo"
              required
              disabled={guardando}
              value={formulario.Sexo}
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
              disabled={guardando}
              value={formulario.ID_Pais}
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

          <CCol md={6}>
            <HotelInput
              type="text"
              name="DNI"
              label="DNI"
              helpText="13 dígitos sin guiones. Llene el DNI o el pasaporte."
              maxLength={13}
              pattern="[0-9]{13}"
              title="El DNI debe tener 13 dígitos"
              disabled={guardando || formulario.Pasaporte.trim() !== ''}
              value={formulario.DNI}
              onChange={handleChange}
            />
          </CCol>

          <CCol md={6}>
            <HotelInput
              type="text"
              name="Pasaporte"
              label="Pasaporte"
              helpText="Para clientes extranjeros."
              maxLength={30}
              disabled={guardando || formulario.DNI.trim() !== ''}
              value={formulario.Pasaporte}
              onChange={handleChange}
            />
          </CCol>

          <CCol md={6}>
            <HotelInput
              type="email"
              name="Correo"
              label="Correo electrónico"
              maxLength={100}
              required
              disabled={guardando}
              value={formulario.Correo}
              onChange={handleChange}
            />
          </CCol>

          <CCol md={6}>
            <HotelInput
              type="tel"
              name="Telefono"
              label="Teléfono"
              maxLength={20}
              required
              disabled={guardando}
              value={formulario.Telefono}
              onChange={handleChange}
            />
          </CCol>
        </CRow>
      </HotelForm>
    </>
  )
}

export default EditarDatosCliente
