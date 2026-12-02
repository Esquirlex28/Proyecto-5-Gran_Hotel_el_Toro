import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import CIcon from '@coreui/icons-react'
import { cilPlus, cilRestaurant, cilPencil, cilTrash } from '@coreui/icons'

import {
  HotelPageHeader,
  HotelButton,
  HotelCard,
  HotelTable,
  HotelSearch,
  HotelBadge,
  HotelConfirm,
  HotelResultModal,
  HotelAlert,
  HotelLoader,
  HotelPagination,
} from '../../components/hotel'

import { getServiciosAdicionales, deleteServicioAdicional } from '../../service/api'

const SERVICIOS_POR_PAGINA = 10

const ServiciosAdicionales = () => {
  const navigate = useNavigate()

  const [servicios, setServicios] = useState([])
  const [busqueda, setBusqueda] = useState('')
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  // PAGINACION
  const [pagina, setPagina] = useState(1)

  // ELIMINAR: servicio seleccionado (null = confirmacion cerrada)
  const [servicioEliminar, setServicioEliminar] = useState(null)
  const [eliminando, setEliminando] = useState(false)

  // RESULTADO DEL DELETE: null = sin mostrar, { ok, mensaje } = mostrar modal
  const [resultado, setResultado] = useState(null)

  // OBTENER SERVICIOS DESDE EL BACKEND

  const cargarServicios = () => {
    getServiciosAdicionales()
      .then((res) => {
        if (!res.ok) {
          setError(res.mensaje)
          return
        }
        setServicios(res.datos)
      })
      .catch(() => setError('No fue posible conectar con el servidor.'))
      .finally(() => setCargando(false))
  }

  useEffect(() => {
    cargarServicios()
  }, [])

  // ELIMINAR SERVICIO

  const eliminarServicio = () => {
    setEliminando(true)

    deleteServicioAdicional(servicioEliminar.ID_Servicio_Adicional)
      .then((res) => {
        setResultado({
          ok: Boolean(res.ok),
          mensaje: res.mensaje || (res.ok ? 'Servicio eliminado.' : 'No fue posible eliminar.'),
        })

        if (res.ok) {
          cargarServicios()
        }
      })
      .catch(() => setResultado({ ok: false, mensaje: 'No fue posible conectar con el servidor.' }))
      .finally(() => {
        setEliminando(false)
        setServicioEliminar(null)
      })
  }

  // BUSCADOR DE SERVICIOS

  const serviciosFiltrados = servicios.filter((s) =>
    [s.Codigo_Servicio, s.Nombre_servicio, s.Nombre_Categoria, s.Precio_Unitario]
      .map((valor) => String(valor ?? ''))
      .join(' ')
      .toLowerCase()
      .includes(busqueda.trim().toLowerCase()),
  )

  // PAGINACION: solo se dibujan los servicios de la pagina actual

  const serviciosPagina = serviciosFiltrados.slice(
    (pagina - 1) * SERVICIOS_POR_PAGINA,
    pagina * SERVICIOS_POR_PAGINA,
  )

  // COLUMNAS DE LA TABLA

  const columns = [
    {
      key: 'Codigo_Servicio',
      label: 'Código',
      render: (s) => <span className="text-body-secondary">{s.Codigo_Servicio}</span>,
    },
    {
      key: 'Nombre_servicio',
      label: 'Servicio',
      render: (s) => (
        <>
          <CIcon icon={cilRestaurant} className="me-2 text-body-secondary" />
          <strong>{s.Nombre_servicio}</strong>
        </>
      ),
    },
    {
      key: 'Nombre_Categoria',
      label: 'Categoría',
      render: (s) => <HotelBadge color="info">{s.Nombre_Categoria}</HotelBadge>,
    },
    {
      key: 'Precio_Unitario',
      label: 'Precio unitario',
      render: (s) => (
        <>
          <span className="me-1 text-body-secondary">L</span>
          {Number(s.Precio_Unitario).toFixed(2)}
        </>
      ),
    },
    {
      key: 'acciones',
      label: 'Acciones',
      className: 'text-center',
      render: (s) => (
        <div className="d-flex flex-wrap justify-content-center gap-2">
          <HotelButton
            color="primary"
            size="sm"
            variant="outline"
            icon={cilPencil}
            onClick={() =>
              navigate(`/panel/serviciosadicionales/${s.ID_Servicio_Adicional}/editar`)
            }
          >
            Modificar
          </HotelButton>

          <HotelButton
            color="danger"
            size="sm"
            variant="outline"
            icon={cilTrash}
            onClick={() => setServicioEliminar(s)}
          >
            Eliminar
          </HotelButton>
        </div>
      ),
    },
  ]

  return (
    <>
      {/* ENCABEZADO PRINCIPAL */}

      <HotelPageHeader
        title="CRUD de los servicios adicionales"
        description="Aquí encontrarás el catálogo de servicios que se cargan a la habitación."
        icon={cilRestaurant}
        actions={
          <HotelButton
            color="primary"
            variant="outline"
            icon={cilPlus}
            onClick={() => navigate('/panel/serviciosadicionales/form')}
          >
            Crear servicio
          </HotelButton>
        }
      />

      {/* MENSAJE DE ERROR */}

      {error && (
        <HotelAlert color="danger" title="Error de conexión" className="mb-4">
          {error}
        </HotelAlert>
      )}

      {/* TARJETA CON BUSCADOR Y TABLA */}

      <HotelCard
        title="Servicios adicionales"
        subtitle="Catálogo de servicios con su categoría y precio"
        className="mb-4"
      >
        <div className="mb-4">
          <HotelSearch
            value={busqueda}
            placeholder="Buscar servicio..."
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
        </div>

        {/* INDICADOR DE CARGA */}

        {cargando ? (
          <HotelLoader message="Cargando servicios..." />
        ) : (
          !error && (
            <>
              <HotelTable
                columns={columns}
                data={serviciosPagina}
                rowKey="ID_Servicio_Adicional"
                emptyMessage={
                  busqueda.trim() ? 'No se encontraron servicios.' : 'No hay servicios registrados.'
                }
              />

              {/* PAGINACION */}

              <HotelPagination
                currentPage={pagina}
                totalItems={serviciosFiltrados.length}
                pageSize={SERVICIOS_POR_PAGINA}
                onPageChange={setPagina}
                className="mt-4"
              />
            </>
          )
        )}
      </HotelCard>

      {/* CONFIRMACION PARA ELIMINAR */}

      <HotelConfirm
        visible={servicioEliminar !== null}
        onClose={() => setServicioEliminar(null)}
        onConfirm={eliminarServicio}
        loading={eliminando}
        title="Eliminar servicio"
        message={`¿Seguro que deseas eliminar el servicio "${servicioEliminar?.Nombre_servicio ?? ''}"?`}
        confirmText="Eliminar"
        cancelText="Cancelar"
        color="danger"
        icon={cilTrash}
        confirmIcon={cilTrash}
      >
        Esta acción no se puede deshacer.
      </HotelConfirm>

      {/* RESULTADO DEL DELETE */}

      <HotelResultModal resultado={resultado} onClose={() => setResultado(null)} />
    </>
  )
}

export default ServiciosAdicionales
