import React, { useEffect, useState } from 'react'
import { CRow, CCol } from '@coreui/react'
import { cilBrush, cilReload, cilCheckCircle, cilTrash } from '@coreui/icons'

import { getHabitacionesEstado, patchEstadoHabitacion } from '../../service/api'

import {
  HotelPageHeader,
  HotelButton,
  HotelEmpty,
  HotelLoader,
  HotelAlert,
  HotelSelect,
  HotelRackCard,
  HotelStatCard,
  HotelResultModal,
} from '../../components/hotel'

// Flujo de limpieza: Sucia -> En limpieza -> Disponible
const siguientePaso = {
  Sucia: { estado: 'En limpieza', texto: 'Empezar limpieza', color: 'warning' },
  'En limpieza': { estado: 'Disponible', texto: 'Marcar disponible', color: 'success' },
}

const TableroLimpieza = () => {
  const [habitaciones, setHabitaciones] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [filtroPiso, setFiltroPiso] = useState('')
  const [actualizando, setActualizando] = useState(null)
  const [resultado, setResultado] = useState(null)

  const cargarHabitaciones = () => {
    getHabitacionesEstado()
      .then((res) => {
        if (!res.ok) {
          setError(res.mensaje)
          return
        }
        setError('')
        setHabitaciones(res.datos)
      })
      .catch(() => setError('No fue posible conectar con el servidor.'))
      .finally(() => setCargando(false))
  }

  useEffect(() => {
    cargarHabitaciones()
  }, [])

  const actualizar = () => {
    setCargando(true)
    cargarHabitaciones()
  }

  const contar = (estado) => habitaciones.filter((h) => h.Nombre_Estado === estado).length

  const pendientes = habitaciones.filter(
    (h) => siguientePaso[h.Nombre_Estado] && (!filtroPiso || h.Nombre_Piso === filtroPiso),
  )

  const pisos = []
  habitaciones.forEach((h) => {
    if (siguientePaso[h.Nombre_Estado] && !pisos.includes(h.Nombre_Piso)) {
      pisos.push(h.Nombre_Piso)
    }
  })
  pisos.sort((a, b) => String(a).localeCompare(String(b), 'es', { numeric: true }))

  const pisosConPendientes = pisos.filter((piso) => pendientes.some((h) => h.Nombre_Piso === piso))

  // Si sale bien solo se recarga el tablero (sin modal, para que sea rapido en la tablet);
  // si hay error se muestra el modal.

  const avanzar = (h) => {
    const paso = siguientePaso[h.Nombre_Estado]
    setActualizando(h.ID_Habitacion)

    patchEstadoHabitacion(h.ID_Habitacion, { Nombre_Estado: paso.estado })
      .then((res) => {
        if (!res.ok) {
          setResultado({ ok: false, mensaje: res.mensaje })
          return
        }
        cargarHabitaciones()
      })
      .catch(() => setResultado({ ok: false, mensaje: 'No fue posible conectar con el servidor.' }))
      .finally(() => setActualizando(null))
  }

  return (
    <>
      <HotelPageHeader
        title="Tablero de limpieza"
        description="Habitaciones sucias y en limpieza. Marca cada paso al terminarlo."
        icon={cilBrush}
        actions={
          <HotelButton
            color="secondary"
            variant="outline"
            icon={cilReload}
            disabled={cargando}
            onClick={actualizar}
          >
            Actualizar
          </HotelButton>
        }
      />

      {error && (
        <HotelAlert color="danger" title="Error de conexión" className="mb-4">
          {error}
        </HotelAlert>
      )}

      {cargando && habitaciones.length === 0 ? (
        <HotelLoader message="Cargando habitaciones..." />
      ) : (
        !error && (
          <>
            <CRow xs={{ cols: 1 }} sm={{ cols: 3 }} className="g-3 mb-4">
              <CCol>
                <HotelStatCard
                  title="Sucias"
                  value={contar('Sucia')}
                  icon={cilTrash}
                  color="danger"
                />
              </CCol>
              <CCol>
                <HotelStatCard
                  title="En limpieza"
                  value={contar('En limpieza')}
                  icon={cilBrush}
                  color="warning"
                />
              </CCol>
              <CCol>
                <HotelStatCard
                  title="Disponibles"
                  value={contar('Disponible')}
                  icon={cilCheckCircle}
                  color="success"
                />
              </CCol>
            </CRow>

            <CRow className="mb-4">
              <CCol md={6} lg={3}>
                <HotelSelect value={filtroPiso} onChange={(e) => setFiltroPiso(e.target.value)}>
                  <option value="">Todos los pisos</option>
                  {pisos.map((piso) => (
                    <option key={piso} value={piso}>
                      {piso}
                    </option>
                  ))}
                </HotelSelect>
              </CCol>
            </CRow>

            {pendientes.length > 0 ? (
              pisosConPendientes.map((piso) => {
                const delPiso = pendientes.filter((h) => h.Nombre_Piso === piso)

                return (
                  <div key={piso} className="mb-4">
                    <h5 className="mb-3">
                      {piso}{' '}
                      <span className="text-body-secondary fs-6 fw-normal">
                        · {delPiso.length} {delPiso.length === 1 ? 'pendiente' : 'pendientes'}
                      </span>
                    </h5>

                    <CRow
                      xs={{ cols: 2 }}
                      sm={{ cols: 3 }}
                      md={{ cols: 4 }}
                      lg={{ cols: 6 }}
                      className="g-3"
                    >
                      {delPiso.map((h) => {
                        const paso = siguientePaso[h.Nombre_Estado]

                        return (
                          <CCol key={h.ID_Habitacion}>
                            <HotelRackCard
                              habitacion={{
                                numero: h.Numero_Habitacion,
                                tipo: h.Nombre_Tipo,
                                estado: h.Nombre_Estado,
                                color: h.Color,
                              }}
                            >
                              <HotelButton
                                color={paso.color}
                                disabled={actualizando !== null}
                                onClick={() => avanzar(h)}
                              >
                                {actualizando === h.ID_Habitacion ? 'Guardando...' : paso.texto}
                              </HotelButton>
                            </HotelRackCard>
                          </CCol>
                        )
                      })}
                    </CRow>
                  </div>
                )
              })
            ) : (
              /* ESTADO VACIO */

              <HotelEmpty
                title="No hay habitaciones pendientes"
                description={
                  filtroPiso
                    ? 'Este piso no tiene habitaciones sucias ni en limpieza.'
                    : 'Todas las habitaciones están limpias.'
                }
                actionText={filtroPiso ? 'Ver todos los pisos' : 'Actualizar'}
                onAction={() => (filtroPiso ? setFiltroPiso('') : actualizar())}
              />
            )}
          </>
        )
      )}

      <HotelResultModal resultado={resultado} onClose={() => setResultado(null)} />
    </>
  )
}

export default TableroLimpieza
