import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'

import { HotelAuthLayout, HotelCard, HotelLoginForm } from '../../../components/hotel'

import { postLoginEmpleado } from '../../../service/api'
import { guardarSesion } from '../../../service/sesion'

const Login = () => {
  const navigate = useNavigate()

  const [credenciales, setCredenciales] = useState({ Usuario: '', Password: '' })
  const [entrando, setEntrando] = useState(false)
  const [error, setError] = useState('')

  // CAMBIOS EN LOS CAMPOS

  const handleChange = (e) => {
    const { name, value } = e.target

    setCredenciales((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  // INICIAR SESION

  const handleSubmit = () => {
    setError('')
    setEntrando(true)

    postLoginEmpleado({
      Usuario: credenciales.Usuario.trim(),
      Password: credenciales.Password,
    })
      .then((res) => {
        // Usuario o contraseña incorrectos, o empleado inactivo
        if (!res.ok) {
          setError(res.mensaje || 'No fue posible iniciar sesión.')
          return
        }

        // Se guardan los datos del empleado y se entra al panel
        guardarSesion(res.empleado)
        navigate('/panel/dashboard')
      })
      .catch(() => setError('No fue posible conectar con el servidor.'))
      .finally(() => setEntrando(false))
  }

  return (
    <HotelAuthLayout>
      <HotelCard title="Iniciar sesión" subtitle="Ingrese con su usuario de empleado">
        <HotelLoginForm
          values={credenciales}
          onChange={handleChange}
          onSubmit={handleSubmit}
          loading={entrando}
          error={error}
          emailLabel="Usuario"
          emailName="Usuario"
          emailType="text"
          passwordName="Password"
        />
      </HotelCard>
    </HotelAuthLayout>
  )
}

export default Login
