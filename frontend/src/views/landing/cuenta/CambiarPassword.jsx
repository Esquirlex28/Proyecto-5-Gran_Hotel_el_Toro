import React, { useState } from 'react'
import { CRow, CCol } from '@coreui/react'

import CIcon from '@coreui/icons-react'
import { cilLockLocked } from '@coreui/icons'

import { HotelForm, HotelPasswordInput, HotelResultModal } from '../../../components/hotel'

import { postLoginCliente, putUsuarioCliente } from '../../../service/api'

const formularioVacio = {
  Actual: '',
  Nueva: '',
  Confirmar: '',
}

const CambiarPassword = ({ sesion }) => {
  const [formulario, setFormulario] = useState(formularioVacio)
  const [guardando, setGuardando] = useState(false)
  const [resultado, setResultado] = useState(null)

  const handleChange = (e) => {
    const { name, value } = e.target

    setFormulario((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  // GUARDAR LA NUEVA CONTRASEÑA

  const handleSubmit = (e) => {
    e.preventDefault()

    if (formulario.Nueva !== formulario.Confirmar) {
      setResultado({ ok: false, mensaje: 'La nueva contraseña y la confirmación no coinciden.' })
      return
    }

    setGuardando(true)

    postLoginCliente({ Usuario: sesion.usuario, Password: formulario.Actual })
      .then((login) => {
        if (!login.ok) {
          setResultado({ ok: false, mensaje: 'La contraseña actual no es correcta.' })
          return
        }

        return putUsuarioCliente(sesion.id_usuario_huesped, {
          Usuario: sesion.usuario,
          Password: formulario.Nueva,
        }).then((res) => {
          setResultado({
            ok: Boolean(res.ok),
            mensaje:
              res.mensaje || (res.ok ? 'Contraseña actualizada.' : 'No fue posible guardar.'),
          })

          if (res.ok) {
            setFormulario(formularioVacio)
          }
        })
      })
      .catch(() => setResultado({ ok: false, mensaje: 'No fue posible conectar con el servidor.' }))
      .finally(() => setGuardando(false))
  }

  return (
    <>
      <HotelResultModal resultado={resultado} onClose={() => setResultado(null)} />

      <HotelForm
        title="Cambiar contraseña"
        subtitle={`Usuario: ${sesion.usuario}`}
        icon={<CIcon icon={cilLockLocked} size="xl" />}
        onSubmit={handleSubmit}
        onCancel={() => setFormulario(formularioVacio)}
        submitText="Cambiar contraseña"
        cancelText="Limpiar"
        loading={guardando}
        disabled={guardando}
      >
        <CRow className="g-4">
          <CCol md={4}>
            <HotelPasswordInput
              name="Actual"
              label="Contraseña actual"
              autoComplete="current-password"
              required
              disabled={guardando}
              value={formulario.Actual}
              onChange={handleChange}
            />
          </CCol>

          <CCol md={4}>
            <HotelPasswordInput
              name="Nueva"
              label="Nueva contraseña"
              autoComplete="new-password"
              required
              disabled={guardando}
              value={formulario.Nueva}
              onChange={handleChange}
            />
          </CCol>

          <CCol md={4}>
            <HotelPasswordInput
              name="Confirmar"
              label="Confirmar nueva contraseña"
              autoComplete="new-password"
              required
              disabled={guardando}
              value={formulario.Confirmar}
              onChange={handleChange}
            />
          </CCol>
        </CRow>
      </HotelForm>
    </>
  )
}

export default CambiarPassword
