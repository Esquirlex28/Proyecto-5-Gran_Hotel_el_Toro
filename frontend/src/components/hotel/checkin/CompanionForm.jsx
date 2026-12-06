import React, { useState } from 'react'
import { CRow, CCol } from '@coreui/react'
import HotelCard from '../HotelCard'
import HotelInput from '../HotelInput'
import HotelSelect from '../HotelSelect'
import HotelDateInput from '../HotelDateInput'
import HotelButton from '../HotelButton'
import HotelAlert from '../HotelAlert'

const inicial = {
  primerNombre: '',
  segundoNombre: '',
  primerApellido: '',
  segundoApellido: '',
  dni: '',
  pasaporte: '',
  fechaNacimiento: '',
  sexo: '',
}

const CompanionForm = ({
  acompanantes = [],
  maximo = Infinity,
  onChange,
}) => {
  const [datos, setDatos] = useState(inicial)
  const [error, setError] = useState('')

  const cambiar = (e) => {
    setDatos((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }))
    setError('')
  }

  const agregar = () => {
    if (acompanantes.length >= maximo) {
      setError('Se alcanzó la capacidad máxima.')
      return
    }

    if (
      !datos.primerNombre.trim() ||
      !datos.primerApellido.trim() ||
      !datos.fechaNacimiento ||
      !['1', '2'].includes(datos.sexo)
    ) {
      setError('Complete los campos obligatorios.')
      return
    }

    const dni = datos.dni.trim()

    if (dni && (dni.length !== 13 || isNaN(dni))) {
      setError('La identidad debe tener 13 dígitos sin guiones.')
      return
    }

    const hoy = new Date()
    hoy.setHours(23, 59, 59, 999)

    const nacimiento = new Date(
      `${datos.fechaNacimiento}T00:00:00`,
    )

    if (
      !Number.isFinite(nacimiento.getTime()) ||
      nacimiento > hoy ||
      nacimiento.getFullYear() < 1900
    ) {
      setError('Fecha de nacimiento no válida.')
      return
    }

    const repetido = acompanantes.some((item) =>
      (datos.dni.trim() &&
        item.dni === datos.dni.trim()) ||
      (datos.pasaporte.trim() &&
        item.pasaporte === datos.pasaporte.trim()),
    )

    if (repetido) {
      setError('El acompañante ya está registrado.')
      return
    }

    onChange?.([
      ...acompanantes,
      {
        ...datos,
        dni: datos.dni.trim(),
        pasaporte: datos.pasaporte.trim(),
        sexo: Number(datos.sexo),
      },
    ])

    setDatos({ ...inicial })
    setError('')
  }

  return (
    <HotelCard title="Registro de acompañantes">
      {error && (
        <HotelAlert color="danger">{error}</HotelAlert>
      )}

      <CRow className="g-3">
        {[
          ['primerNombre', 'Primer nombre *'],
          ['segundoNombre', 'Segundo nombre'],
          ['primerApellido', 'Primer apellido *'],
          ['segundoApellido', 'Segundo apellido'],
          ['dni', 'Identidad'],
          ['pasaporte', 'Pasaporte'],
        ].map(([name, label]) => (
          <CCol md={6} key={name}>
            <HotelInput
              name={name}
              label={label}
              maxLength={name === 'dni' ? 13 : undefined}
              value={datos[name]}
              onChange={cambiar}
            />
          </CCol>
        ))}

        <CCol md={6}>
          <HotelDateInput
            label="Fecha de nacimiento *"
            value={datos.fechaNacimiento}
            onChange={(e) =>
              setDatos((prev) => ({
                ...prev,
                fechaNacimiento: e.target.value,
              }))
            }
          />
        </CCol>

        <CCol md={6}>
          <HotelSelect
            label="Sexo *"
            name="sexo"
            value={datos.sexo}
            onChange={cambiar}
          >
            <option value="">Seleccione</option>
            <option value="1">Masculino</option>
            <option value="2">Femenino</option>
          </HotelSelect>
        </CCol>
      </CRow>

      <HotelButton
        type="button"
        className="mt-3"
        onClick={agregar}
        disabled={acompanantes.length >= maximo}
      >
        Agregar acompañante
      </HotelButton>

      <hr />

      <h6>Acompañantes registrados: {acompanantes.length}</h6>

      {acompanantes.map((item, index) => (
        <div
          key={index}
          className="border rounded p-2 mb-2 d-flex justify-content-between align-items-center gap-2"
        >
          <span>
            {item.primerNombre} {item.primerApellido}
          </span>

          <HotelButton
            type="button"
            size="sm"
            color="danger"
            variant="outline"
            onClick={() =>
              onChange?.(
                acompanantes.filter((_, i) => i !== index),
              )
            }
          >
            Eliminar
          </HotelButton>
        </div>
      ))}
    </HotelCard>
  )
}

export default CompanionForm