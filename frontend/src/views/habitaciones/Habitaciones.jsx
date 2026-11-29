import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CRow, CCol } from '@coreui/react'
import { cilPlus, cilBed } from '@coreui/icons'

import { getHabitaciones } from '../../service/api'

import {
  HotelPageHeader,
  HotelButton,
  HotelSearch,
  HotelEmpty,
  HotelLoader,
  HotelAlert,
  HotelRoomCard,
} from '../../components/hotel'

import habitacion1 from './../../assets/images/habitacion-1.jpg'
import habitacion2 from './../../assets/images/habitacion-2.jpg'
import habitacion3 from './../../assets/images/habitacion-3.jpg'
import habitacion4 from './../../assets/images/habitacion-4.jpg'
import habitacion5 from './../../assets/images/habitacion-5.jpg'
import habitacion6 from './../../assets/images/habitacion-6.jpg'

// Imagen que corresponde a cada tipo de habitación
const imagenesPorTipo = {
  'Sencilla Deluxe': habitacion1,
  'Doble Deluxe': habitacion2,
  'Junior Suite': habitacion3,
  'Suite Ejecutiva': habitacion4,
  Familiar: habitacion5,
  'Suite Presidencial': habitacion6,
}

const Habitaciones = () => {
  const navigate = useNavigate()

  const [habitaciones, setHabitaciones] = useState([])
  const [busqueda, setBusqueda] = useState('')
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  // OBTENER HABITACIONES DESDE EL BACKEND
  useEffect(() => {
    getHabitaciones()
      .then((res) => {
        if (!res.ok) {
          setError(res.mensaje)
        }
        setHabitaciones(res.datos)
        setCargando(false)
      })
      .catch((e) => {
        setError(e.mensaje)
      })
  }, [])
  // BUSCADOR DE HABITACIONES

  const habitacionesFiltradas = habitaciones.filter((h) =>
    [
      h.Numero_Habitacion,
      h.Nombre_Estado,
      h.Nombre_Tipo,
      h.Nombre_Piso,
      h.Capacidad_Maxima,
      h.Tarifa_Base,
    ]
      .map((valor) => String(valor ?? ''))
      .join(' ')
      .toLowerCase()
      .includes(busqueda.trim().toLowerCase()),
  )

  return (
    <>
      {/* ENCABEZADO DE LA PANTALLA */}

      <HotelPageHeader
        title="CRUD de las habitaciones"
        description="Aquí encontrarás las habitaciones registradas para poder gestionarlas."
        icon={cilBed}
        actions={
          <HotelButton
            color="primary"
            variant="outline"
            icon={cilPlus}
            onClick={() => {
              navigate('/panel/habitaciones/form')
            }}
          >
            Crear habitación
          </HotelButton>
        }
      />

      {/* BUSCADOR DE HABITACIONES */}

      <CRow className="mb-4">
        <CCol md={6} lg={4}>
          <HotelSearch
            value={busqueda}
            placeholder="Buscar habitación..."
            disabled={cargando || Boolean(error)}
            onChange={(e) => setBusqueda(e.target.value)}
            onClear={() => setBusqueda('')}
          />
        </CCol>
      </CRow>

      {/* MENSAJE DE ERROR */}

      {error && (
        <HotelAlert color="danger" title="Error de conexión" className="mb-4">
          {error}
        </HotelAlert>
      )}

      {/* INDICADOR DE CARGA */}

      {cargando ? (
        <HotelLoader message="Cargando habitaciones..." />
      ) : (
        !error && (
          <>
            {/* CANTIDAD DE HABITACIONES */}

            <p className="text-body-secondary mb-3">
              Mostrando {habitacionesFiltradas.length} de {habitaciones.length} habitaciones.
            </p>

            {/* LISTADO DE HABITACIONES */}

            {habitacionesFiltradas.length > 0 ? (
              <CRow xs={{ cols: 1 }} md={{ cols: 2 }} lg={{ cols: 2 }} className="g-4 mb-4">
                {habitacionesFiltradas.map((h) => (
                  <CCol key={h.ID_Habitacion}>
                    <HotelRoomCard
                      habitacion={{
                        numero: h.Numero_Habitacion,
                        nombre: h.Nombre_Tipo,
                        tipo: h.Nombre_Tipo,
                        descripcion: h.Tipo_Vista,
                        capacidad: h.Capacidad_Maxima,
                        precio: h.Tarifa_Base,
                        estado: h.Nombre_Estado,
                        imagen: h.Nombre_Tipo ? imagenesPorTipo[h.Nombre_Tipo] : habitacion1,
                        servicios: h.Comodidades ? h.Comodidades.split(',') : [],
                      }}
                      onView={() => navigate(`/panel/habitaciones/${h.ID_Habitacion}`)}
                      onEdit={() => navigate(`/panel/habitaciones/${h.ID_Habitacion}/editar`)}
                    />
                  </CCol>
                ))}
              </CRow>
            ) : (
              /* ESTADO VACIO */

              <HotelEmpty
                title={
                  busqueda.trim()
                    ? 'No se encontraron habitaciones'
                    : 'No hay habitaciones registradas'
                }

                description={
                  busqueda.trim()
                    ? 'Intente buscar con otro número, tipo, piso o estado.'
                    : 'Agregue una habitación para comenzar.'
                }

                actionText={busqueda.trim() ? 'Limpiar búsqueda' : 'Crear habitación'}

                actionIcon={busqueda.trim() ? undefined : cilPlus}

                onAction={() => {
                  if (busqueda.trim()) {
                    setBusqueda('')
                  } else {
                    navigate('/panel/habitaciones/form')
                  }
                }}
              />
            )}
          </>
        )
      )}
    </>
  )
}

export default Habitaciones
