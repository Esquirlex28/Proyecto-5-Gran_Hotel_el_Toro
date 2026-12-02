import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import {
  CNavbar,
  CNavbarBrand,
  CNavbarToggler,
  CCollapse,
  CNavbarNav,
  CNavItem,
  CNavLink,
  CContainer,
  CButton,
  CDropdown,
  CDropdownToggle,
  CDropdownMenu,
  CDropdownHeader,
  CDropdownItem,
  CDropdownDivider,
  useColorModes,
} from '@coreui/react'

import CIcon from '@coreui/icons-react'
import * as icons from '@coreui/icons'

import { HotelLogo, HotelAvatar } from '../hotel'
import { obtenerSesionCliente, cerrarSesionCliente } from '../../service/sesion'
import { obtenerCarrito, obtenerServiciosCarrito } from '../../service/carrito'
import { CartButton } from './carrito'

const enlaces = [
  { nombre: 'Inicio', ruta: '/#inicio' },
  { nombre: 'Habitaciones', ruta: '/#habitaciones' },
  { nombre: 'Servicios', ruta: '/#servicios' },
  { nombre: 'Nosotros', ruta: '/#nosotros' },
  { nombre: 'Galería', ruta: '/#galeria' },
  { nombre: 'Contacto', ruta: '/#contacto' },
]

const LandingHeader = () => {
  const [visible, setVisible] = useState(false)

  // Cliente que inicio sesion (null = nadie)
  const [cliente, setCliente] = useState(obtenerSesionCliente())

  const navigate = useNavigate()

  const salir = () => {
    cerrarSesionCliente()
    setCliente(null)
    navigate('/')
  }

  const { colorMode, setColorMode } = useColorModes(
    'coreui-free-react-admin-template-theme',
  )

  const oscuro =
    colorMode === 'dark' ||
    (colorMode === 'auto' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches)

  const cambiarTema = () => {
    setColorMode(oscuro ? 'light' : 'dark')
  }

  return (
    <CNavbar expand="lg" className="landing-navbar">
      <CContainer>

        <CNavbarBrand
          as={Link}
          to="/"
          className="d-flex align-items-center gap-2"
        >
          <div className="landing-logo-box">
            <HotelLogo width={44} />
          </div>

          <span className="landing-brand">
            Gran Hotel El Toro
          </span>
        </CNavbarBrand>

        <CNavbarToggler
          onClick={() => setVisible(!visible)}
          aria-expanded={visible}
          aria-label="Abrir menú"
        />

        <CCollapse
          className="navbar-collapse"
          visible={visible}
        >
          <CNavbarNav className="mx-auto">
            {enlaces.map((enlace) => (
              <CNavItem key={enlace.ruta}>
                <CNavLink
                  href={enlace.ruta}
                  onClick={() => setVisible(false)}
                >
                  {enlace.nombre}
                </CNavLink>
              </CNavItem>
            ))}
          </CNavbarNav>

          <div className="d-flex align-items-center flex-wrap gap-2 landing-auth-actions">

            <CButton
              color="primary"
              variant="outline"
              onClick={cambiarTema}
              title={oscuro ? 'Modo claro' : 'Modo oscuro'}
              aria-label={oscuro ? 'Activar modo claro' : 'Activar modo oscuro'}
            >
              <CIcon
                icon={
                  oscuro
                    ? icons.cilSun || icons.cilStar
                    : icons.cilMoon || icons.cilStar
                }
              />
            </CButton>

            <CartButton
              cantidad={obtenerCarrito().length + obtenerServiciosCarrito().length}
              showLabel={false}
              onClick={() => navigate('/carrito')}
            />

            {cliente ? (
              <CDropdown variant="nav-item" placement="bottom-end">
                <CDropdownToggle caret={false} title="Mi cuenta" aria-label="Mi cuenta">
                  <HotelAvatar name={cliente.nombre_completo} size="sm" />
                </CDropdownToggle>

                <CDropdownMenu className="pt-0">
                  <CDropdownHeader className="bg-body-secondary fw-semibold">
                    {cliente.nombre_completo}
                  </CDropdownHeader>

                  <CDropdownItem as="div" className="d-flex align-items-center">
                    <CIcon icon={icons.cilUser} className="me-2" />
                    {cliente.usuario}
                  </CDropdownItem>

                  <CDropdownItem as="div" className="d-flex align-items-center">
                    <CIcon icon={icons.cilEnvelopeClosed} className="me-2" />
                    {cliente.correo}
                  </CDropdownItem>

                  <CDropdownDivider />

                  <CDropdownItem as={Link} to="/mi-cuenta" className="d-flex align-items-center">
                    <CIcon icon={icons.cilUser} className="me-2" />
                    Mi cuenta
                  </CDropdownItem>

                  <CDropdownItem
                    as="button"
                    type="button"
                    className="d-flex align-items-center text-danger"
                    onClick={salir}
                  >
                    <CIcon icon={icons.cilAccountLogout} className="me-2" />
                    Cerrar sesión
                  </CDropdownItem>
                </CDropdownMenu>
              </CDropdown>
            ) : (
              <CButton as={Link} to="/login-cliente" color="primary" variant="outline">
                Iniciar sesión
              </CButton>
            )}

            <CButton
              as="a"
              href="/#reservaciones"
              color="primary"
              onClick={() => setVisible(false)}
            >
              Reservar ahora
            </CButton>

          </div>
        </CCollapse>

      </CContainer>
    </CNavbar>
  )
}

export default LandingHeader