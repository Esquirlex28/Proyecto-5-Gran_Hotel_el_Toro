import React from 'react'
import { useNavigate } from 'react-router-dom'
import { CRow, CCol } from '@coreui/react'
import CIcon from '@coreui/icons-react'

import {
  cilSpeedometer,
  cilBed,
  cilTags,
  cilBuilding,
  cilFlagAlt,
  cilStar,
  cilGlobeAlt,
  cilPeople,
  cilContact,
  cilBriefcase,
  cilArrowRight,
  cilInfo,
} from '@coreui/icons'

import {
  HotelPageHeader,
  HotelCard,
  HotelButton,
  HotelStatCard,
  HotelAlert,
} from '../../components/hotel'

// MODULOS DEL SISTEMA (en el mismo orden y con los mismos iconos que el menu lateral)

const modulosHotel = [
  {
    titulo: 'Habitaciones',
    descripcion: 'Consulte, cree, modifique y administre las habitaciones del hotel.',
    icono: cilBed,
    ruta: '/panel/habitaciones',
  },
  {
    titulo: 'Tipos de habitación',
    descripcion: 'Categorías de habitaciones, capacidad, tarifa base y comodidades.',
    icono: cilTags,
    ruta: '/panel/tipohabitacion',
  },
  {
    titulo: 'Pisos',
    descripcion: 'Pisos del hotel, su capacidad de habitaciones y observaciones.',
    icono: cilBuilding,
    ruta: '/panel/pisos',
  },
  {
    titulo: 'Estados de habitación',
    descripcion: 'Estados en los que puede estar una habitación (disponible, ocupada...).',
    icono: cilFlagAlt,
    ruta: '/panel/estadoshabitacion',
  },
  {
    titulo: 'Comodidades',
    descripcion: 'Catálogo de comodidades que se asignan a los tipos de habitación.',
    icono: cilStar,
    ruta: '/panel/comodidades',
  },
]

const modulosPersonas = [
  {
    titulo: 'Países',
    descripcion: 'Países y nacionalidades que se asignan a los clientes.',
    icono: cilGlobeAlt,
    ruta: '/panel/paises',
  },
  {
    titulo: 'Clientes',
    descripcion: 'Huéspedes del hotel con su documento, contacto y país.',
    icono: cilPeople,
    ruta: '/panel/clientes',
  },
  {
    titulo: 'Empleados',
    descripcion: 'Personal del hotel, su cargo, salario y usuario de acceso.',
    icono: cilContact,
    ruta: '/panel/empleados',
  },
  {
    titulo: 'Cargos',
    descripcion: 'Puestos de trabajo de los empleados y su salario base.',
    icono: cilBriefcase,
    ruta: '/panel/cargos',
  },
]

const Dashboard = () => {
  const navigate = useNavigate()

  // TARJETA DE UN MODULO (se usa para todos los modulos de las listas de arriba)

  const tarjetaModulo = (modulo) => (
    <CCol key={modulo.ruta} md={6} lg={4}>
      <HotelCard
        title={modulo.titulo}
        icon={<CIcon icon={modulo.icono} size="xl" />}
        className="h-100"
        hoverable
        footer={
          <HotelButton
            color="primary"
            icon={cilArrowRight}
            className="w-100"
            onClick={() => navigate(modulo.ruta)}
          >
            Gestionar
          </HotelButton>
        }
      >
        <p className="mb-0">{modulo.descripcion}</p>
      </HotelCard>
    </CCol>
  )

  return (
    <>
      {/* ENCABEZADO PRINCIPAL */}

      <HotelPageHeader
        title="Sistema de Hotel El Toro"
        description="Panel principal de administración del hotel."
        icon={cilSpeedometer}
      />

      {/* TARJETA DE BIENVENIDA */}

      <HotelCard
        title="Bienvenido al Gran Hotel El Toro"
        subtitle="Sistema de gestión hotelera"
        icon={<CIcon icon={cilBuilding} size="xl" />}
        className="mb-4"
      >
        <p className="mb-0">
          Desde este panel podrá administrar las habitaciones y sus catálogos, los clientes, los
          empleados y sus cargos. Seleccione uno de los módulos disponibles para comenzar.
        </p>
      </HotelCard>

      {/* TARJETAS DE ESTADISTICAS */}

      <h2 className="h5 mb-3">Resumen general</h2>

      <CRow className="g-4 mb-4">
        <CCol sm={6} lg={4}>
          <HotelStatCard
            title="Habitaciones"
            value="—"
            icon={cilBed}
            color="primary"
            description="Total de habitaciones registradas"
          />
        </CCol>

        <CCol sm={6} lg={4}>
          <HotelStatCard
            title="Tipos de habitación"
            value="—"
            icon={cilTags}
            color="success"
            description="Categorías de habitaciones"
          />
        </CCol>

        <CCol sm={6} lg={4}>
          <HotelStatCard
            title="Pisos"
            value="—"
            icon={cilBuilding}
            color="info"
            description="Total de pisos registrados"
          />
        </CCol>
      </CRow>

      {/* MODULOS DEL HOTEL */}

      <h2 className="h5 mb-3">Gestión del hotel</h2>

      <CRow className="g-4 mb-4">{modulosHotel.map(tarjetaModulo)}</CRow>

      {/* MODULOS DE PERSONAS */}

      <h2 className="h5 mb-3">Usuarios y cuentas</h2>

      <CRow className="g-4 mb-4">{modulosPersonas.map(tarjetaModulo)}</CRow>

      {/* INFORMACION DEL SISTEMA */}

      <HotelAlert color="info" title="Información del sistema" icon={cilInfo}>
        Las estadísticas estarán disponibles cuando el panel se conecte con los servicios
        correspondientes del sistema.
      </HotelAlert>
    </>
  )
}

export default Dashboard
