import React from 'react'
import { Navigate } from 'react-router-dom'

import { AppContent, AppSidebar, AppFooter, AppHeader } from '../components/index'
import { obtenerSesion } from '../service/sesion'

// DISEÑO PRINCIPAL DEL PANEL (menu lateral, encabezado, contenido y pie de pagina)
// Se usa para todas las rutas de routes.js (/panel/...)

const DefaultLayout = () => {
  // PROTECCION DEL PANEL: si nadie ha iniciado sesion, se manda al login
  if (!obtenerSesion()) {
    return <Navigate to="/panel" replace />
  }

  return (
    <div>
      <AppSidebar />
      <div className="wrapper d-flex flex-column min-vh-100">
        <AppHeader />
        <div className="body flex-grow-1">
          <AppContent />
        </div>
        <AppFooter />
      </div>
    </div>
  )
}

export default DefaultLayout
