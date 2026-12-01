import React, { useState } from 'react'
import { CRow, CCol, CAlert } from '@coreui/react'

import {
  ServiceFilters,
  ServiceSearch,
  ServiceCard,
  QuantitySelector,
  CartBar,
} from '../servicios'

import imagenRestaurante from '../../../assets/images/landing/hotel-restaurante.png'
import imagenPiscina from '../../../assets/images/landing/hotel-piscina.png'

const categorias = [
  { id: 1, nombre: 'Alimentación' },
  { id: 2, nombre: 'Entretenimiento' },
  { id: 3, nombre: 'Transporte' },
]

const servicios = [
  {
    id: 1,
    nombre: 'Desayuno buffet',
    descripcion: 'Variedad de alimentos y bebidas.',
    categoria: 'Alimentación',
    categoriaId: 1,
    precio: 350,
    unidad: 'persona',
    imagen: imagenRestaurante,
  },
  {
    id: 2,
    nombre: 'Cena romántica',
    descripcion: 'Cena especial para disfrutar en pareja.',
    categoria: 'Alimentación',
    categoriaId: 1,
    precio: 1200,
    unidad: 'servicio',
    imagen: imagenRestaurante,
  },
  {
    id: 3,
    nombre: 'Acceso a piscina',
    descripcion: 'Disfruta de nuestras instalaciones.',
    categoria: 'Entretenimiento',
    categoriaId: 2,
    precio: 250,
    unidad: 'persona',
    imagen: imagenPiscina,
  },
  {
    id: 4,
    nombre: 'Transporte al aeropuerto',
    descripcion: 'Traslado privado desde o hacia el hotel.',
    categoria: 'Transporte',
    categoriaId: 3,
    precio: 800,
    unidad: 'viaje',
  },
]

const ServicesDemo = () => {
  const [categoria, setCategoria] = useState('')
  const [busqueda, setBusqueda] = useState('')
  const [cantidades, setCantidades] = useState({})
  const [mensaje, setMensaje] = useState('')

  const filtrados = servicios.filter(
    (servicio) =>
      (categoria === '' ||
        servicio.categoriaId === categoria) &&
      servicio.nombre
        .toLowerCase()
        .includes(busqueda.toLowerCase())
  )

  const agregarServicio = (servicio) => {
    setCantidades((prev) => ({
      ...prev,
      [servicio.id]: (prev[servicio.id] || 0) + 1,
    }))
  }

  const cambiarCantidad = (id, cantidad) => {
    setCantidades((prev) => ({
      ...prev,
      [id]: cantidad,
    }))
  }

  const cantidadTotal = Object.values(cantidades).reduce(
    (total, cantidad) => total + cantidad,
    0
  )

  const total = servicios.reduce(
    (suma, servicio) =>
      suma +
      servicio.precio * (cantidades[servicio.id] || 0),
    0
  )

  return (
    <section className="mb-5">

      <h2 className="mb-2">
        Componentes de servicios
      </h2>

      <p className="text-body-secondary mb-4">
        Demostración de servicios adicionales.
      </p>

      {mensaje && (
        <CAlert color="success">
          {mensaje}
        </CAlert>
      )}

      <ServiceFilters
        categorias={categorias}
        selected={categoria}
        onChange={setCategoria}
      />

      <div className="my-4">
        <ServiceSearch
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          onClear={() => setBusqueda('')}
        />
      </div>

      <CRow className="g-4">

        {filtrados.map((servicio) => (
          <CCol md={6} xl={3} key={servicio.id}>

            <ServiceCard
              servicio={servicio}
              cantidad={cantidades[servicio.id] || 0}
              onAdd={agregarServicio}
            />

            {cantidades[servicio.id] > 0 && (
              <div className="d-flex justify-content-center mt-3">
                <QuantitySelector
                  value={cantidades[servicio.id]}
                  min={0}
                  max={10}
                  onChange={(cantidad) =>
                    cambiarCantidad(servicio.id, cantidad)
                  }
                />
              </div>
            )}

          </CCol>
        ))}

        {filtrados.length === 0 && (
          <CCol xs={12}>
            <p className="text-center text-body-secondary">
              No se encontraron servicios.
            </p>
          </CCol>
        )}

      </CRow>

      <div className="mt-4">
        <CartBar
          cantidad={cantidadTotal}
          total={total}
          visible={cantidadTotal > 0}
          onContinue={() =>
            setMensaje(
              'Servicios agregados al carrito de prueba.'
            )
          }
        />
      </div>

    </section>
  )
}

export default ServicesDemo