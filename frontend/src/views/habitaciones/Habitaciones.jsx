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
  HotelSelect,
  HotelPagination,
} from '../../components/hotel'

// Cantidad de tarjetas por pagina (multiplo de 2 porque la cuadricula es de 2 columnas)
const HABITACIONES_POR_PAGINA = 6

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

  // FILTROS ('' = todos)
  const [filtroEstado, setFiltroEstado] = useState('')
  const [filtroTipo, setFiltroTipo] = useState('')
  const [filtroPiso, setFiltroPiso] = useState('')

  // PAGINACION
  const [pagina, setPagina] = useState(1)

  // OBTENER HABITACIONES DESDE EL BACKEND
  useEffect(() => {
    getHabitaciones()
      .then((res) => {
        if (!res.ok) {
          setError(res.mensaje)
          return
        }
        setHabitaciones(res.datos)
      })
      .catch(() => setError('No fue posible conectar con el servidor.'))
      .finally(() => setCargando(false))
  }, [])

  // OPCIONES DE LOS FILTROS
  // Se sacan de las habitaciones cargadas, sin repetir y en orden alfabetico

  const valoresUnicos = (campo) => {
    const lista = []

    habitaciones.forEach((h) => {
      if (h[campo] && !lista.includes(h[campo])) {
        lista.push(h[campo])
      }
    })

    return lista.sort()
  }

  const estados = valoresUnicos('Nombre_Estado')
  const tipos = valoresUnicos('Nombre_Tipo')
  const pisos = valoresUnicos('Nombre_Piso')

  // BUSCADOR Y FILTROS
  // El buscador revisa todos los datos de la tarjeta; los selects comparan el valor exacto

  const textoBusqueda = busqueda.trim().toLowerCase()

  const coincideBusqueda = (h) =>
    [
      h.Numero_Habitacion,
      h.Nombre_Estado,
      h.Nombre_Tipo,
      h.Nombre_Piso,
      h.Tipo_Vista,
      h.Capacidad_Maxima,
      h.Tarifa_Base,
      h.Comodidades,
    ]
      .map((valor) => String(valor ?? ''))
      .join(' ')
      .toLowerCase()
      .includes(textoBusqueda)

  const habitacionesFiltradas = habitaciones.filter(
    (h) =>
      coincideBusqueda(h) &&
      (!filtroEstado || h.Nombre_Estado === filtroEstado) &&
      (!filtroTipo || h.Nombre_Tipo === filtroTipo) &&
      (!filtroPiso || h.Nombre_Piso === filtroPiso),
  )

  const hayFiltros = Boolean(busqueda.trim() || filtroEstado || filtroTipo || filtroPiso)

  // Al cambiar cualquier filtro se regresa a la pagina 1 (ver los onChange de abajo)

  const limpiarFiltros = () => {
    setBusqueda('')
    setFiltroEstado('')
    setFiltroTipo('')
    setFiltroPiso('')
    setPagina(1)
  }

  // PAGINACION: solo se dibujan las habitaciones de la pagina actual

  const habitacionesPagina = habitacionesFiltradas.slice(
    (pagina - 1) * HABITACIONES_POR_PAGINA,
    pagina * HABITACIONES_POR_PAGINA,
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

      {/* BUSCADOR Y FILTROS */}

      <CRow className="g-3 mb-4 align-items-end">
        <CCol md={6} lg={3}>
          <HotelSearch
            value={busqueda}
            placeholder="Buscar habitación..."
            disabled={cargando || Boolean(error)}
            onChange={(e) => {
              setBusqueda(e.target.value)
              setPagina(1)
            }}
            onClear={() => {
              setBusqueda('')
              setPagina(1)
            }}
          />
        </CCol>

        <CCol md={6} lg={3}>
          <HotelSelect
            value={filtroEstado}
            disabled={cargando || Boolean(error)}
            onChange={(e) => {
              setFiltroEstado(e.target.value)
              setPagina(1)
            }}
          >
            <option value="">Todos los estados</option>
            {estados.map((estado) => (
              <option key={estado} value={estado}>
                {estado}
              </option>
            ))}
          </HotelSelect>
        </CCol>

        <CCol md={6} lg={3}>
          <HotelSelect
            value={filtroTipo}
            disabled={cargando || Boolean(error)}
            onChange={(e) => {
              setFiltroTipo(e.target.value)
              setPagina(1)
            }}
          >
            <option value="">Todos los tipos</option>
            {tipos.map((tipo) => (
              <option key={tipo} value={tipo}>
                {tipo}
              </option>
            ))}
          </HotelSelect>
        </CCol>

        <CCol md={6} lg={3}>
          <HotelSelect
            value={filtroPiso}
            disabled={cargando || Boolean(error)}
            onChange={(e) => {
              setFiltroPiso(e.target.value)
              setPagina(1)
            }}
          >
            <option value="">Todos los pisos</option>
            {pisos.map((piso) => (
              <option key={piso} value={piso}>
                {piso}
              </option>
            ))}
          </HotelSelect>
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

            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
              <span className="text-body-secondary">
                {habitacionesFiltradas.length} de {habitaciones.length} habitaciones.
              </span>

              {hayFiltros && (
                <HotelButton color="secondary" variant="ghost" size="sm" onClick={limpiarFiltros}>
                  Limpiar filtros
                </HotelButton>
              )}
            </div>

            {/* LISTADO DE HABITACIONES */}

            {habitacionesFiltradas.length > 0 ? (
              <>
                <CRow xs={{ cols: 1 }} md={{ cols: 2 }} lg={{ cols: 2 }} className="g-4 mb-4">
                  {habitacionesPagina.map((h) => (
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

                {/* PAGINACION */}

                <HotelPagination
                  currentPage={pagina}
                  totalItems={habitacionesFiltradas.length}
                  pageSize={HABITACIONES_POR_PAGINA}
                  onPageChange={setPagina}
                  className="mb-4"
                />
              </>
            ) : (
              /* ESTADO VACIO */

              <HotelEmpty
                title={
                  hayFiltros ? 'No se encontraron habitaciones' : 'No hay habitaciones registradas'
                }
                description={
                  hayFiltros
                    ? 'Intente con otro número, estado, tipo o piso.'
                    : 'Agregue una habitación para comenzar.'
                }
                actionText={hayFiltros ? 'Limpiar filtros' : 'Crear habitación'}
                actionIcon={hayFiltros ? undefined : cilPlus}
                onAction={() => {
                  if (hayFiltros) {
                    limpiarFiltros()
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
