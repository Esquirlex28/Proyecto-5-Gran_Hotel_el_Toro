
import React, { useState, useRef } from 'react'

import {
  CCard,
  CCardBody,
  CRow,
  CCol,
  CFormInput,
  CAlert,
} from '@coreui/react'

import HotelSeasonForm, {
  temporadaInicial,
} from './HotelSeasonForm'

import HotelSeasonTable from './HotelSeasonTable'
import HotelDiscountPrice from '../HotelDiscountPrice'

const temporadasPrueba = [
  {
    id: 1,
    nombre: 'Temporada baja',
    fechaInicio: '2027-02-01',
    fechaFin: '2027-03-31',
    descuento: 20,
    activo: true,
  },
  {
    id: 2,
    nombre: 'Navidad',
    fechaInicio: '2026-12-01',
    fechaFin: '2026-12-31',
    descuento: 10,
    activo: true,
  },
  {
    id: 3,
    nombre: 'Promoción de verano',
    fechaInicio: '2027-06-01',
    fechaFin: '2027-07-31',
    descuento: 25,
    activo: false,
  },
]

const SeasonsDemo = () => {
  const [temporadas, setTemporadas] =
    useState(temporadasPrueba)

  const [formulario, setFormulario] =
    useState({ ...temporadasPrueba[0] })

  const [editando, setEditando] =
    useState(temporadasPrueba[0].id)

  const [precioBase, setPrecioBase] =
    useState(4200)

  const [mensaje, setMensaje] =
    useState('')

  const siguienteId = useRef(4)

  const precio = Number(precioBase)
  const porcentaje = Number(formulario.descuento)

  const datosValidos =
    precioBase !== '' &&
    Number.isFinite(precio) &&
    precio >= 0 &&
    formulario.descuento !== '' &&
    Number.isFinite(porcentaje) &&
    porcentaje >= 0 &&
    porcentaje <= 100

  const descuentoAplicado =
    formulario.activo && datosValidos
      ? porcentaje
      : 0

  const precioActual = datosValidos
    ? Math.round(
        precio * (1 - descuentoAplicado / 100) * 100
      ) / 100
    : null

  const nuevaTemporada = () => {
    setFormulario({ ...temporadaInicial })
    setEditando(null)
    setMensaje('')
  }

  const editarTemporada = (temporada) => {
    setFormulario({ ...temporada })
    setEditando(temporada.id)
    setMensaje('')
  }

  const guardarTemporada = (datos) => {
    if (editando !== null) {
      setTemporadas((anteriores) =>
        anteriores.map((temporada) =>
          temporada.id === editando
            ? { ...datos, id: editando }
            : temporada
        )
      )

      setMensaje(
        'Temporada actualizada en la demostración.'
      )
    } else {
      const nueva = {
        ...datos,
        id: siguienteId.current++,
      }

      setTemporadas((anteriores) => [
        ...anteriores,
        nueva,
      ])

      setEditando(nueva.id)
      setFormulario(nueva)

      setMensaje(
        'Temporada registrada en la demostración.'
      )
    }
  }

  const cambiarEstado = (temporada, activo) => {
    setTemporadas((anteriores) =>
      anteriores.map((item) =>
        item.id === temporada.id
          ? { ...item, activo }
          : item
      )
    )

    if (editando === temporada.id) {
      setFormulario((anterior) => ({
        ...anterior,
        activo,
      }))
    }

    setMensaje(
      activo
        ? 'Temporada activada.'
        : 'Temporada desactivada.'
    )
  }

  return (
    <section className="mb-5">

      <h2 className="mb-2">
        Componentes de temporadas y descuentos
      </h2>

      <p className="text-body-secondary mb-4">
        Gestión administrativa y visualización
        de promociones para el cliente.
      </p>

      <CAlert color="info">
        Demostración con datos de prueba.
        Los cambios no se guardan en MySQL
        ni modifican los precios reales del hotel.
      </CAlert>

      {mensaje && (
        <CAlert
          color="success"
          dismissible
          onClose={() => setMensaje('')}
        >
          {mensaje}
        </CAlert>
      )}

      <CRow className="g-4 mb-4">

        <CCol lg={7}>

          <HotelSeasonForm
            key={editando ?? 'nueva'}
            values={formulario}
            onChange={setFormulario}
            onSubmit={guardarTemporada}
            onCancel={nuevaTemporada}
            editing={editando !== null}
          />

        </CCol>

        <CCol lg={5}>

          <CCard>
            <CCardBody>

              <h4>Vista previa del cliente</h4>

              <p className="text-body-secondary">
                Simulación del precio de una habitación
                si se aplicara el descuento configurado.
              </p>

              <CFormInput
                type="number"
                label="Precio original de prueba (L)"
                min={0}
                step="0.01"
                value={precioBase}
                onChange={(e) =>
                  setPrecioBase(e.target.value)
                }
                className="mb-4"
              />

              <hr />

              <h5>Habitación Doble Deluxe</h5>

              <HotelDiscountPrice
                precioAnterior={precio}
                precioActual={precioActual}
                temporada={
                  formulario.activo
                    ? formulario.nombre
                    : ''
                }
                etiqueta="Precio por noche"
              />

              <hr />

              <small className="text-body-secondary">
                El precio mostrado es ilustrativo.
                No comprueba la vigencia de las
                fechas ni consulta el backend.
              </small>

            </CCardBody>
          </CCard>

        </CCol>

      </CRow>

      <HotelSeasonTable
        temporadas={temporadas}
        onCreate={nuevaTemporada}
        onEdit={editarTemporada}
        onToggle={cambiarEstado}
      />

    </section>
  )
}

export default SeasonsDemo
