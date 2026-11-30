import React, { useState } from 'react'
import { CRow, CCol } from '@coreui/react'

import HotelCard from '../HotelCard'
import HotelSelect from '../HotelSelect'
import HotelInput from '../HotelInput'
import HotelButton from '../HotelButton'
import HotelAlert from '../HotelAlert'

import ServiceCategorySelect from './ServiceCategorySelect'

const AddServiceForm = ({
  estancia,
  categorias = [],
  servicios = [],
  onSubmit,
  loading = false,
}) => {
  const [categoria, setCategoria] = useState('')
  const [servicioId, setServicioId] = useState('')
  const [cantidad, setCantidad] = useState(1)
  const [error, setError] = useState('')

  const filtrados = servicios.filter((item) =>
    Number(item.estado ?? 1) === 1 &&
    (!categoria ||
      String(item.categoriaId) === String(categoria)),
  )

  const servicio = filtrados.find(
    (item) => String(item.id) === servicioId,
  )

  const total =
    Math.round(
      Number(servicio?.precio || 0) *
      Number(cantidad || 0) * 100,
    ) / 100

  const enviar = (e) => {
    e.preventDefault()

    if (!estancia || estancia.fechaSalida) {
      setError('Seleccione una estancia activa.')
      return
    }

    const unidades = Number(cantidad)

    if (
      !servicio ||
      !Number.isSafeInteger(unidades) ||
      unidades <= 0 ||
      !Number.isFinite(total) ||
      total <= 0
    ) {
      setError('Seleccione un servicio y cantidad válidos.')
      return
    }

    setError('')

    onSubmit?.({
      estanciaId: estancia.id,
      servicioId: servicio.id,
      nombre: servicio.nombre,
      cantidad: unidades,
      precioUnitario: Number(servicio.precio),
      total,
      estado: 1,
    })
  }

  return (
    <HotelCard title="Agregar consumo">
      <form onSubmit={enviar}>
        {error && (
          <HotelAlert color="danger">{error}</HotelAlert>
        )}

        <CRow className="g-3">
          <CCol md={6}>
            <ServiceCategorySelect
              categorias={categorias}
              value={categoria}
              onChange={(valor) => {
                setCategoria(valor)
                setServicioId('')
              }}
            />
          </CCol>

          <CCol md={6}>
            <HotelSelect
              label="Servicio"
              value={servicioId}
              onChange={(e) => setServicioId(e.target.value)}
              required
            >
              <option value="">Seleccione un servicio</option>

              {filtrados.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.nombre}
                </option>
              ))}
            </HotelSelect>
          </CCol>

          <CCol md={6}>
            <HotelInput
              label="Cantidad"
              type="number"
              min={1}
              step={1}
              value={cantidad}
              onChange={(e) => setCantidad(e.target.value)}
              required
            />
          </CCol>

          <CCol md={6}>
            <HotelInput
              label="Precio unitario (L)"
              value={servicio?.precio ?? ''}
              disabled
            />
          </CCol>
        </CRow>

        <div className="bg-body-tertiary rounded p-3 mt-3">
          <strong>
            Total: {total.toLocaleString('es-HN', {
              style: 'currency',
              currency: 'HNL',
            })}
          </strong>
        </div>

        <HotelButton
          type="submit"
          className="mt-3"
          disabled={
            !estancia ||
            Boolean(estancia.fechaSalida) ||
            !servicio ||
            loading
          }
          loading={loading}
        >
          Registrar consumo
        </HotelButton>
      </form>
    </HotelCard>
  )
}

export default AddServiceForm