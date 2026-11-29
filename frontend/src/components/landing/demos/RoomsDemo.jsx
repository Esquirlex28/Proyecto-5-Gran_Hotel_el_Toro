import React, { useState } from 'react'
import { CRow, CCol, CAlert } from '@coreui/react'

import {
  RoomGallery,
  RoomInfo,
  RoomAmenities,
  RoomBooking,
  RoomPriceSummary,
} from '../habitaciones'

import imagenHabitacion from '../../../assets/images/landing/hotel-habitacion.png'

const RoomsDemo = () => {
  const [values, setValues] = useState({
    llegada: '',
    salida: '',
    huespedes: '1',
    habitacion: '',
  })

  const [disponible, setDisponible] = useState(false)
  const [mensaje, setMensaje] = useState('')

  const noches =
    values.llegada && values.salida
      ? Math.max(
          0,
          (new Date(values.salida) -
            new Date(values.llegada)) / 86400000
        )
      : 0

  const handleChange = (e) => {
    setValues((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }))

    setDisponible(false)
    setMensaje('')
  }

  const handleSearch = () => {
    setDisponible(true)
    setMensaje('Disponibilidad simulada correctamente.')
  }

  return (
    <section className="mb-5">

      <h2 className="mb-2">
        Componentes de habitaciones
      </h2>

      <p className="text-body-secondary mb-4">
        Demostración de los componentes reutilizables.
      </p>

      {mensaje && (
        <CAlert color="success">
          {mensaje}
        </CAlert>
      )}

      <CRow className="g-4">

        <CCol lg={7}>

          <RoomGallery
            images={[imagenHabitacion]}
            title="Sencilla Deluxe"
          />

          <div className="mt-4">
            <RoomInfo
              nombre="Sencilla Deluxe"
              descripcion="Habitación elegante y confortable, ideal para disfrutar de una estancia relajante."
              capacidad={2}
              cama="King Size"
              vista="Vista al jardín"
              piso="Primer piso"
              disponibles={3}
            />
          </div>

          <div className="mt-4">
            <RoomAmenities
              comodidades={[
                { nombre: 'Wi-Fi gratuito' },
                { nombre: 'Aire acondicionado' },
                { nombre: 'Televisión Smart TV' },
                { nombre: 'Baño privado' },
                { nombre: 'Servicio a la habitación' },
                { nombre: 'Caja de seguridad' },
              ]}
            />
          </div>

        </CCol>

        <CCol lg={5}>

          <RoomBooking
            values={values}
            capacidad={2}
            habitaciones={[
              { id: 101, nombre: 'Habitación 101' },
              { id: 102, nombre: 'Habitación 102' },
              { id: 103, nombre: 'Habitación 103' },
            ]}
            onChange={handleChange}
            onSearch={handleSearch}
          />

          <div className="mt-4">
            <RoomPriceSummary
              precioNoche={3200}
              noches={noches}
              cantidad={1}
              servicios={0}
              descuento={0}
              isv={3200 * noches * 0.15}
              turismo={3200 * noches * 0.04}
              disabled={!disponible || noches <= 0}
              onAddToCart={() =>
                setMensaje(
                  'Habitación agregada al carrito de prueba.'
                )
              }
            />
          </div>

        </CCol>

      </CRow>

    </section>
  )
}

export default RoomsDemo