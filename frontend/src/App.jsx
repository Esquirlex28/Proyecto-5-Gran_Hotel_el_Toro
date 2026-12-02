/**
 * App Component
 *
 * Root application component that sets up routing, theme management,
 * and lazy-loaded page components with suspense boundaries.
 *
 * Features:
 * - Client-side routing with BrowserRouter
 * - Theme detection from URL parameters and Redux state
 * - Lazy loading for all routes with loading spinner fallback
 * - Public routes (login, register, error pages)
 * - Protected routes wrapped in DefaultLayout
 *
 * @module App
 */

import React, { Suspense, useEffect } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { useSelector } from 'react-redux'

import { CSpinner, useColorModes } from '@coreui/react'
import './scss/style.scss'

// Containers
const DefaultLayout = React.lazy(() => import('./layout/DefaultLayout'))

// Landing Page
const LandingPage = React.lazy(() => import('./views/landing/LandingPage'))

// Pages
const Login = React.lazy(() => import('./views/authentication/login/Login'))

// Login y registro de clientes (landing)
const LoginCliente = React.lazy(() => import('./views/authentication/cliente/LoginCliente'))
const RegistroCliente = React.lazy(() => import('./views/authentication/cliente/RegistroCliente'))
const MiCuenta = React.lazy(() => import('./views/landing/MiCuenta'))
const DetalleHabitacion = React.lazy(() => import('./views/landing/DetalleHabitacion'))
const Carrito = React.lazy(() => import('./views/landing/Carrito'))
const Pago = React.lazy(() => import('./views/landing/Pago'))

/**
 * Main Application Component
 *
 * Manages application-wide concerns:
 * - Theme initialization and persistence
 * - Client-side routing configuration
 * - Lazy loading with suspense fallbacks
 * - Theme detection from URL query parameters
 *
 * Theme priority:
 * 1. URL parameter (?theme=dark)
 * 2. Redux stored theme
 * 3. Browser/system preference (auto)
 *
 * @component
 * @returns {React.ReactElement} Application root with routing
 *
 * @example
 * // Standard usage in index.js
 * import App from './App'
 * ReactDOM.render(<App />, document.getElementById('root'))
 */
const App = () => {
  const { isColorModeSet, setColorMode } = useColorModes('coreui-free-react-admin-template-theme')
  const storedTheme = useSelector((state) => state.theme)

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.href.split('?')[1])
    const theme = urlParams.get('theme') && urlParams.get('theme').match(/^[A-Za-z0-9\s]+/)[0]
    if (theme) {
      setColorMode(theme)
    }

    if (isColorModeSet()) {
      return
    }

    setColorMode(storedTheme)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <BrowserRouter>
      <Suspense
        fallback={
          <div className="pt-3 text-center">
            <CSpinner color="primary" variant="grow" />
          </div>
        }
      >
        <Routes>
          <Route path="/" name="Landing Page" element={<LandingPage />} />
          <Route exact path="/panel" name="Login Page" element={<Login />} />
          <Route exact path="/login" name="Login Page" element={<Login />} />
          <Route exact path="/login-cliente" name="Login Cliente" element={<LoginCliente />} />
          <Route exact path="/registro" name="Registro Cliente" element={<RegistroCliente />} />
          <Route exact path="/mi-cuenta" name="Mi cuenta" element={<MiCuenta />} />
          <Route path="/habitacion/:idTipo" name="Habitacion" element={<DetalleHabitacion />} />
          <Route exact path="/carrito" name="Carrito" element={<Carrito />} />
          <Route exact path="/pago" name="Pago" element={<Pago />} />
          <Route path="*" name="Home" element={<DefaultLayout />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}

export default App
