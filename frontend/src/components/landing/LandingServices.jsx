import React, { useEffect, useState } from 'react'
import { CContainer, CRow, CCol, CCard, CCardBody, CButton } from '@coreui/react'

import CIcon from '@coreui/icons-react'
import {
  cilRestaurant,
  cilDrink,
  cilRoom,
  cilFridge,
  cilShower,
  cilSpa,
  cilCarAlt,
  cilStar,
  cilPlus,
} from '@coreui/icons'

import { HotelResultModal } from '../hotel'
import {
  getCategoriasServicios,
  getServiciosAdicionales,
  getServiciosPrereservables,
} from '../../service/api'
import { agregarServicioCarrito } from '../../service/carrito'

const formatearPrecio = (precio) =>
  new Intl.NumberFormat('es-HN', { style: 'currency', currency: 'HNL' }).format(Number(precio))

const iconosCategoria = {
  Restaurante: cilRestaurant,
  Bar: cilDrink,
  'Room Service': cilRoom,
  Minibar: cilFridge,
  Lavandería: cilShower,
  'Spa y Bienestar': cilSpa,
  'Transporte y Tours': cilCarAlt,
}

const LandingServices = () => {
  const [categorias, setCategorias] = useState([])
  const [servicios, setServicios] = useState([])
  const [prereservables, setPrereservables] = useState([])
  const [resultado, setResultado] = useState(null)

  // Si el servidor falla la seccion queda vacia (no se muestra un error tecnico al cliente)
  useEffect(() => {
    getCategoriasServicios()
      .then((res) => {
        if (res.ok) setCategorias(res.datos)
      })
      .catch(() => {})

    getServiciosAdicionales()
      .then((res) => {
        if (res.ok) setServicios(res.datos)
      })
      .catch(() => {})

    getServiciosPrereservables()
      .then((res) => {
        if (res.ok) setPrereservables(res.datos.map((s) => s.ID_Servicio_Adicional))
      })
      .catch(() => {})
  }, [])

  // AGREGAR UN SERVICIO AL CARRITO (Bar, Minibar y Lavanderia se cargan durante la estancia)

  const agregar = (servicio, categoria) => {
    agregarServicioCarrito({
      id: servicio.ID_Servicio_Adicional,
      nombre: servicio.Nombre_servicio,
      categoria: categoria.Nombre_Categoria,
      precio: Number(servicio.Precio_Unitario),
    })

    setResultado({ ok: true, mensaje: `${servicio.Nombre_servicio} agregado al carrito.` })
  }

  // Una card por categoria activa con sus servicios
  const categoriasActivas = categorias
    .filter((c) => Number(c.Estado) === 1)
    .map((c) => ({
      ...c,
      servicios: servicios.filter((s) => s.ID_Categoria === c.ID_Categoria_Servicio),
    }))
    .filter((c) => c.servicios.length > 0)

  return (
    <section id="servicios" className="landing-section landing-services">
      <CContainer>
        <HotelResultModal resultado={resultado} onClose={() => setResultado(null)} />

        <div className="landing-section-heading">
          <span className="landing-section-label">COMODIDAD EN CADA DETALLE</span>

          <h2>Servicios y experiencias</h2>

          <p>Todo lo que necesitas para disfrutar de una estancia especial.</p>
        </div>

        <CRow xs={{ cols: 1 }} sm={{ cols: 2 }} lg={{ cols: 3 }} className="g-3">
          {categoriasActivas.map((categoria) => (
            <CCol key={categoria.ID_Categoria_Servicio}>
              <CCard className="landing-service-card h-100">
                <CCardBody>
                  <div className="landing-service-icon">
                    <CIcon
                      icon={iconosCategoria[categoria.Nombre_Categoria] || cilStar}
                      size="lg"
                    />
                  </div>

                  <h3>{categoria.Nombre_Categoria}</h3>
                  <p>{categoria.Descripcion}</p>

                  <ul className="landing-service-list">
                    {categoria.servicios.map((s) => (
                      <li key={s.ID_Servicio_Adicional}>
                        <span>{s.Nombre_servicio}</span>
                        <strong>{formatearPrecio(s.Precio_Unitario)}</strong>

                        {prereservables.includes(s.ID_Servicio_Adicional) && (
                          <CButton
                            color="primary"
                            variant="ghost"
                            size="sm"
                            className="landing-service-add"
                            aria-label={`Agregar ${s.Nombre_servicio} al carrito`}
                            onClick={() => agregar(s, categoria)}
                          >
                            <CIcon icon={cilPlus} />
                          </CButton>
                        )}
                      </li>
                    ))}
                  </ul>
                </CCardBody>
              </CCard>
            </CCol>
          ))}
        </CRow>
      </CContainer>
    </section>
  )
}

export default LandingServices
