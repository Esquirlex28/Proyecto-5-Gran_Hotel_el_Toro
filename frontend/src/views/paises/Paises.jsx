import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import CIcon from '@coreui/icons-react'
import { cilPlus, cilGlobeAlt, cilCompass, cilPencil, cilTrash } from '@coreui/icons'

import {
  HotelPageHeader,
  HotelButton,
  HotelCard,
  HotelTable,
  HotelSearch,
  HotelConfirm,
  HotelResultModal,
  HotelAlert,
  HotelLoader,
  HotelPagination,
  HotelBadge,
} from '../../components/hotel'

import { getTodosPaises, deletePais } from '../../service/api'

// Cantidad de paises por pagina
const PAISES_POR_PAGINA = 10

const Paises = () => {
  const navigate = useNavigate()

  const [paises, setPaises] = useState([])
  const [busqueda, setBusqueda] = useState('')
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  // PAGINACION
  const [pagina, setPagina] = useState(1)

  // ELIMINAR: pais seleccionado (null = confirmacion cerrada)
  const [paisEliminar, setPaisEliminar] = useState(null)
  const [eliminando, setEliminando] = useState(false)

  // RESULTADO DEL DELETE: null = sin mostrar, { ok, mensaje } = mostrar modal
  const [resultado, setResultado] = useState(null)

  // OBTENER PAISES DESDE EL BACKEND (activos e inactivos)

  const cargarPaises = () => {
    getTodosPaises()
      .then((res) => {
        if (!res.ok) {
          setError(res.mensaje)
          return
        }
        setPaises(res.datos)
      })
      .catch(() => setError('No fue posible conectar con el servidor.'))
      .finally(() => setCargando(false))
  }

  useEffect(() => {
    cargarPaises()
  }, [])

  // ELIMINAR PAIS (en el backend solo lo desactiva: Estado = 0)

  const eliminarPais = () => {
    setEliminando(true)

    deletePais(paisEliminar.ID_Pais)
      // El backend responde { ok, mensaje } tanto si sale bien como si falla
      .then((res) => {
        setResultado({
          ok: Boolean(res.ok),
          mensaje: res.mensaje || (res.ok ? 'País eliminado.' : 'No fue posible eliminar.'),
        })

        // Si se elimino, se vuelve a pedir la lista para que aparezca como inactivo
        if (res.ok) {
          cargarPaises()
        }
      })
      .catch(() => setResultado({ ok: false, mensaje: 'No fue posible conectar con el servidor.' }))
      .finally(() => {
        setEliminando(false)
        setPaisEliminar(null)
      })
  }

  // BUSCADOR DE PAISES

  const paisesFiltrados = paises.filter((p) =>
    [p.Nombre_Pais, p.Nacionalidad, Number(p.Estado) === 1 ? 'Activo' : 'Inactivo']
      .map((valor) => String(valor ?? ''))
      .join(' ')
      .toLowerCase()
      .includes(busqueda.trim().toLowerCase()),
  )

  // PAGINACION: solo se muestran los paises de la pagina actual

  const paisesPagina = paisesFiltrados.slice(
    (pagina - 1) * PAISES_POR_PAGINA,
    pagina * PAISES_POR_PAGINA,
  )

  // COLUMNAS DE LA TABLA

  const columns = [
    {
      key: 'Nombre_Pais',
      label: 'Nombre',
      render: (p) => (
        <>
          <CIcon icon={cilGlobeAlt} className="me-2 text-body-secondary" />
          <strong>{p.Nombre_Pais}</strong>
        </>
      ),
    },
    {
      key: 'Nacionalidad',
      label: 'Nacionalidad',
      render: (p) => (
        <>
          <CIcon icon={cilCompass} className="me-2 text-body-secondary" />
          {p.Nacionalidad}
        </>
      ),
    },
    {
      key: 'Estado',
      label: 'Estado',
      render: (p) => (
        <HotelBadge color={Number(p.Estado) === 1 ? 'success' : 'secondary'}>
          {Number(p.Estado) === 1 ? 'Activo' : 'Inactivo'}
        </HotelBadge>
      ),
    },
    {
      key: 'acciones',
      label: 'Acciones',
      className: 'text-center',
      render: (p) => (
        <div className="d-flex flex-wrap justify-content-center gap-2">
          <HotelButton
            color="primary"
            size="sm"
            variant="outline"
            icon={cilPencil}
            onClick={() => navigate(`/panel/paises/${p.ID_Pais}/editar`)}
          >
            Modificar
          </HotelButton>

          <HotelButton
            color="danger"
            size="sm"
            variant="outline"
            icon={cilTrash}
            // Un pais inactivo ya esta "eliminado": para reactivarlo se usa Modificar
            disabled={Number(p.Estado) !== 1}
            onClick={() => setPaisEliminar(p)}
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
        title="CRUD de los países"
        description="Aquí encontrarás todos los países del sistema para poder gestionarlos."
        icon={cilGlobeAlt}
        actions={
          <HotelButton
            color="primary"
            variant="outline"
            icon={cilPlus}
            onClick={() => navigate('/panel/paises/form')}
          >
            Crear país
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
        title="Países"
        subtitle="Solo los países activos se pueden asignar a los clientes"
        className="mb-4"
      >
        <div className="mb-4">
          <HotelSearch
            value={busqueda}
            placeholder="Buscar país..."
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
          <HotelLoader message="Cargando países..." />
        ) : (
          !error && (
            <>
              <HotelTable
                columns={columns}
                data={paisesPagina}
                rowKey="ID_Pais"
                emptyMessage={
                  busqueda.trim() ? 'No se encontraron países.' : 'No hay países registrados.'
                }
              />

              {/* PAGINACION (ya muestra "Mostrando X - Y de N registros") */}

              {paisesFiltrados.length > 0 && (
                <HotelPagination
                  currentPage={pagina}
                  totalItems={paisesFiltrados.length}
                  pageSize={PAISES_POR_PAGINA}
                  onPageChange={setPagina}
                  className="mt-3"
                />
              )}
            </>
          )
        )}
      </HotelCard>

      {/* CONFIRMACION PARA ELIMINAR */}

      <HotelConfirm
        visible={paisEliminar !== null}
        onClose={() => setPaisEliminar(null)}
        onConfirm={eliminarPais}
        loading={eliminando}
        title="Eliminar país"
        message={`¿Seguro que deseas eliminar el país "${paisEliminar?.Nombre_Pais ?? ''}"?`}
        confirmText="Eliminar"
        cancelText="Cancelar"
        color="danger"
        icon={cilTrash}
        confirmIcon={cilTrash}
      >
        El país quedará inactivo y ya no se podrá asignar a los clientes. Se puede reactivar desde
        Modificar.
      </HotelConfirm>

      {/* RESULTADO DEL DELETE */}

      <HotelResultModal resultado={resultado} onClose={() => setResultado(null)} />
    </>
  )
}

export default Paises
