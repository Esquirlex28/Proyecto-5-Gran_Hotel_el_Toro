import React from 'react'
import CIcon from '@coreui/icons-react'
import {
  cilBarcode,
  cilBed,
  cilBriefcase,
  cilBrush,
  cilBuilding,
  cilContact,
  cilFlagAlt,
  cilGlobeAlt,
  cilPeople,
  cilSpeedometer,
  cilStar,
  cilTags,
} from '@coreui/icons'
import { CNavItem, CNavTitle } from '@coreui/react'

const _nav = [
  {
    component: CNavItem,
    name: 'Dashboard',
    to: '/panel/dashboard',
    icon: <CIcon icon={cilSpeedometer} customClassName="nav-icon" />,
  },
  { component: CNavTitle, name: 'Habitaciones y Tarifas' },
  {
    component: CNavItem,
    name: 'Habitaciones',
    to: '/panel/habitaciones',
    icon: <CIcon icon={cilBed} customClassName="nav-icon" />,
  },
  {
    component: CNavItem,
    name: 'Tipo Habitaciones',
    to: '/panel/tipohabitacion',
    icon: <CIcon icon={cilTags} customClassName="nav-icon" />,
  },
  {
    component: CNavItem,
    name: 'Pisos',
    to: '/panel/pisos',
    icon: <CIcon icon={cilBuilding} customClassName="nav-icon" />,
  },
  {
    component: CNavItem,
    name: 'Estados Habitacion',
    to: '/panel/estadoshabitacion',
    icon: <CIcon icon={cilFlagAlt} customClassName="nav-icon" />,
  },
  {
    component: CNavItem,
    name: 'Comodidades',
    to: '/panel/comodidades',
    icon: <CIcon icon={cilStar} customClassName="nav-icon" />,
  },
  { component: CNavTitle, name: 'Rack Habitaciones y Reservas' },
  {
    component: CNavItem,
    name: 'Rack de Habitaciones',
    to: '/panel/rackhabitaciones',
    icon: <CIcon icon={cilBed} customClassName="nav-icon" />,
  },
  { component: CNavTitle, name: 'Gobernanta y Limpieza' },
  {
    component: CNavItem,
    name: 'Tablero de Limpieza',
    to: '/panel/limpieza',
    icon: <CIcon icon={cilBrush} customClassName="nav-icon" />,
  },
  { component: CNavTitle, name: 'Usuarios y Cuentas' },
  {
    component: CNavItem,
    name: 'Paises',
    to: '/panel/paises',
    icon: <CIcon icon={cilGlobeAlt} customClassName="nav-icon" />,
  },
  {
    component: CNavItem,
    name: 'Clientes',
    to: '/panel/clientes',
    icon: <CIcon icon={cilPeople} customClassName="nav-icon" />,
  },
  {
    component: CNavItem,
    name: 'Empleados',
    to: '/panel/empleados',
    icon: <CIcon icon={cilContact} customClassName="nav-icon" />,
  },
  {
    component: CNavItem,
    name: 'Cargos',
    to: '/panel/cargos',
    icon: <CIcon icon={cilBriefcase} customClassName="nav-icon" />,
  },
  { component: CNavTitle, name: 'Facturación' },
  {
    component: CNavItem,
    name: 'Correlativos SAR',
    to: '/panel/correlativossar',
    icon: <CIcon icon={cilBarcode} customClassName="nav-icon" />,
  },
]

export default _nav
