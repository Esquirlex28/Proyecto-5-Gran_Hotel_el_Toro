import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import CIcon from '@coreui/icons-react'
import { cilPlus, cilList, cilPencil, cilTrash } from '@coreui/icons'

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
} from '../../components/hotel'

import { getCategoriasServicios, deleteCategoriaServicio } from '../../service/api'

const CategoriasServicios = () => {
  const navigate = useNavigate()

  const [categorias, setCategorias] = useState([])
  const [busqueda, setBusqueda] = useState('')
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  // ELIMINAR: categoria seleccionada (null = confirmacion cerrada)
  const [categoriaEliminar, setCategoriaEliminar] = useState(null)
  const [eliminando, setEliminando] = useState(false)

  // RESULTADO DEL DELETE: null = sin mostrar, { ok, mensaje } = mostrar modal
  const [resultado, setResultado] = useState(null)

  // OBTENER CATEGORIAS DESDE EL BACKEND

  const cargarCategorias = () => {
    getCategoriasServicios()
      .then((res) => {
        if (!res.ok) {
          setError(res.mensaje)
          return
        }
        setCategorias(res.datos)
      })
      .catch(() => setError('No fue posible conectar con el servidor.'))
      .finally(() => setCargando(false))
  }

  useEffect(() => {
    cargarCategorias()
  }, [])

  // ELIMINAR CATEGORIA

  const eliminarCategoria = () => {
    setEliminando(true)

    deleteCategoriaServicio(categoriaEliminar.ID_Categoria_Servicio)
      .then((res) => {
        setResultado({
          ok: Boolean(res.ok),
          mensaje: res.mensaje || (res.ok ? 'Categoría eliminada.' : 'No fue posible eliminar.'),
        })

        if (res.ok) {
          cargarCategorias()
        }
      })
      .catch(() => setResultado({ ok: false, mensaje: 'No fue posible conectar con el servidor.' }))
      .finally(() => {
        setEliminando(false)
        setCategoriaEliminar(null)
      })
  }

  // BUSCADOR DE CATEGORIAS

  const categoriasFiltradas = categorias.filter((c) =>
    [c.Nombre_Categoria, c.Descripcion, Number(c.Estado) === 1 ? 'Activa' : 'Inactiva']
      .map((valor) => String(valor ?? ''))
      .join(' ')
      .toLowerCase()
      .includes(busqueda.trim().toLowerCase()),
  )

  // COLUMNAS DE LA TABLA

  const columns = [
    {
      key: 'ID_Categoria_Servicio',
      label: '#',
    },
    {
      key: 'Nombre_Categoria',
      label: 'Nombre',
      render: (c) => (
        <>
          <CIcon icon={cilList} className="me-2 text-body-secondary" />
          <strong>{c.Nombre_Categoria}</strong>
        </>
      ),
    },
    {
      key: 'Descripcion',
      label: 'Descripción',
      render: (c) => <span className="text-body-secondary">{c.Descripcion || '—'}</span>,
    },
    {
      key: 'Estado',
      label: 'Estado',
      render: (c) => (
        <HotelBadge color={Number(c.Estado) === 1 ? 'success' : 'secondary'}>
          {Number(c.Estado) === 1 ? 'Activa' : 'Inactiva'}
        </HotelBadge>
      ),
    },
    {
      key: 'acciones',
      label: 'Acciones',
      className: 'text-center',
      render: (c) => (
        <div className="d-flex flex-wrap justify-content-center gap-2">
          <HotelButton
            color="primary"
            size="sm"
            variant="outline"
            icon={cilPencil}
            onClick={() => navigate(`/panel/categoriasservicios/${c.ID_Categoria_Servicio}/editar`)}
          >
            Modificar
          </HotelButton>

          <HotelButton
            color="danger"
            size="sm"
            variant="outline"
            icon={cilTrash}
            onClick={() => setCategoriaEliminar(c)}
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
        title="CRUD de las categorías de servicios"
        description="Aquí encontrarás las categorías de los servicios adicionales del hotel."
        icon={cilList}
        actions={
          <HotelButton
            color="primary"
            variant="outline"
            icon={cilPlus}
            onClick={() => navigate('/panel/categoriasservicios/form')}
          >
            Crear categoría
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
        title="Categorías de servicios"
        subtitle="Restaurante, minibar, lavandería y demás grupos de servicios"
        className="mb-4"
      >
        <div className="mb-4">
          <HotelSearch
            value={busqueda}
            placeholder="Buscar categoría..."
            disabled={cargando || Boolean(error)}
            onChange={(e) => setBusqueda(e.target.value)}
            onClear={() => setBusqueda('')}
          />
        </div>

        {/* INDICADOR DE CARGA */}

        {cargando ? (
          <HotelLoader message="Cargando categorías..." />
        ) : (
          !error && (
            <>
              <p className="text-body-secondary mb-3">
                Mostrando {categoriasFiltradas.length} de {categorias.length} categorías.
              </p>

              <HotelTable
                columns={columns}
                data={categoriasFiltradas}
                rowKey="ID_Categoria_Servicio"
                emptyMessage={
                  busqueda.trim()
                    ? 'No se encontraron categorías.'
                    : 'No hay categorías registradas.'
                }
              />
            </>
          )
        )}
      </HotelCard>

      {/* CONFIRMACION PARA ELIMINAR */}

      <HotelConfirm
        visible={categoriaEliminar !== null}
        onClose={() => setCategoriaEliminar(null)}
        onConfirm={eliminarCategoria}
        loading={eliminando}
        title="Eliminar categoría"
        message={`¿Seguro que deseas eliminar la categoría "${categoriaEliminar?.Nombre_Categoria ?? ''}"?`}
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

export default CategoriasServicios
