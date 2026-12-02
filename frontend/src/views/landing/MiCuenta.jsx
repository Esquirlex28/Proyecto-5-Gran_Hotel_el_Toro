import React, { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { CContainer, CRow, CCol } from '@coreui/react'

import { LandingHeader, LandingFooter } from '../../components/landing'
import { HotelAlert, HotelLoader } from '../../components/hotel'

import { getCliente, getPaises } from '../../service/api'
import { obtenerSesionCliente } from '../../service/sesion'

import DatosCliente from './cuenta/DatosCliente'
import EditarDatosCliente from './cuenta/EditarDatosCliente'
import ReservacionesCliente from './cuenta/ReservacionesCliente'
import FacturasCliente from './cuenta/FacturasCliente'
import TarjetasCliente from './cuenta/TarjetasCliente'
import CambiarPassword from './cuenta/CambiarPassword'

import './landing.scss'

const MiCuenta = () => {
  const sesion = obtenerSesionCliente()
  const idHuesped = sesion?.id_huesped

  const [cliente, setCliente] = useState(null)
  const [paises, setPaises] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [editando, setEditando] = useState(false)

  // OBTENER LOS DATOS DEL CLIENTE Y LOS PAISES

  const cargarCliente = () => {
    getCliente(idHuesped)
      .then((res) => {
        if (!res.ok) {
          setError(res.mensaje)
          return
        }
        setCliente(res.datos)
      })
      .catch(() => setError('No fue posible conectar con el servidor.'))
      .finally(() => setCargando(false))
  }

  useEffect(() => {
    if (!idHuesped) return

    cargarCliente()

    getPaises().then((res) => {
      if (res.ok) setPaises(res.datos)
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idHuesped])

  if (!sesion) {
    return <Navigate to="/login-cliente" replace />
  }

  const datosGuardados = () => {
    setEditando(false)
    cargarCliente()
  }

  return (
    <div className="hotel-landing">
      <LandingHeader />

      <main>
        <section className="landing-section">
          <CContainer>
            {/* TITULO */}

            <div className="landing-section-heading">
              <span className="landing-section-label">Mi cuenta</span>
              <h2>Hola, {sesion.nombre_completo}</h2>
              <p>
                Aquí puede revisar y actualizar sus datos, sus tarjetas y consultar sus
                reservaciones y facturas.
              </p>
            </div>

            {/* ERROR AL CARGAR */}

            {error && (
              <HotelAlert color="danger" title="Error de conexión" className="mb-4">
                {error}
              </HotelAlert>
            )}

            {cargando ? (
              <HotelLoader message="Cargando sus datos..." />
            ) : (
              cliente && (
                <CRow className="g-4">
                  {/* DATOS DEL CLIENTE */}

                  <CCol lg={4}>
                    <DatosCliente
                      cliente={cliente}
                      paises={paises}
                      onEdit={editando ? undefined : () => setEditando(true)}
                    />
                  </CCol>

                  <CCol lg={8}>
                    {editando ? (
                      <EditarDatosCliente
                        cliente={cliente}
                        paises={paises}
                        sesion={sesion}
                        onCancel={() => setEditando(false)}
                        onGuardado={datosGuardados}
                      />
                    ) : (
                      <div className="d-flex flex-column gap-4">
                        <ReservacionesCliente idHuesped={idHuesped} />

                        <FacturasCliente idHuesped={idHuesped} />

                        <TarjetasCliente idHuesped={idHuesped} />

                        <CambiarPassword sesion={sesion} />
                      </div>
                    )}
                  </CCol>
                </CRow>
              )
            )}
          </CContainer>
        </section>
      </main>

      <LandingFooter />
    </div>
  )
}

export default MiCuenta
