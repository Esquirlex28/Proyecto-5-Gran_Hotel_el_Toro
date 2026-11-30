import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'

import { HotelAuthLayout, HotelCard, HotelLoginForm } from '../../../components/hotel'

import { postLoginCliente } from '../../../service/api'
import { guardarSesionCliente } from '../../../service/sesion'

const LoginCliente = () => {
  const navigate = useNavigate()

  const [credenciales, setCredenciales] = useState({ Usuario: '', Password: '' })
  const [entrando, setEntrando] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (e) => {
    const { name, value } = e.target

    setCredenciales((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSubmit = () => {
    setError('')
    setEntrando(true)

    postLoginCliente({
      Usuario: credenciales.Usuario.trim(),
      Password: credenciales.Password,
    })
      .then((res) => {
        if (!res.ok) {
          setError(res.mensaje || 'No fue posible iniciar sesión.')
          return
        }

        guardarSesionCliente(res.cliente)
        navigate('/')
      })
      .catch(() => setError('No fue posible conectar con el servidor.'))
      .finally(() => setEntrando(false))
  }

  return (
    <HotelAuthLayout>
      <HotelCard title="Iniciar sesión" subtitle="Ingrese con su cuenta de cliente">
        <HotelLoginForm
          values={credenciales}
          onChange={handleChange}
          onSubmit={handleSubmit}
          onRegister={() => navigate('/registro')}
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

export default LoginCliente
