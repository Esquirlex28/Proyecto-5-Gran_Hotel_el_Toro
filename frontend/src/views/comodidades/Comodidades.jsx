import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import CIcon from '@coreui/icons-react'
import { cilPlus, cilStar, cilPencil, cilTrash } from '@coreui/icons'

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

import { getComodidades, deleteComodidad } from '../../service/api'

const Comodidades = () => {
  const navigate = useNavigate()

  const [comodidades, setComodidades] = useState([])
  const [busqueda, setBusqueda] = useState('')
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  // ELIMINAR: comodidad seleccionada (null = confirmacion cerrada)
  const [comodidadEliminar, setComodidadEliminar] = useState(null)
  const [eliminando, setEliminando] = useState(false)

  // RESULTADO DEL DELETE: null = sin mostrar, { ok, mensaje } = mostrar modal
  const [resultado, setResultado] = useState(null)

  // OBTENER COMODIDADES DESDE EL BACKEND

  const cargarComodidades = () => {
    getComodidades()
      .then((res) => {
        if (!res.ok) {
          setError(res.mensaje)
          return
        }
        setComodidades(res.datos)
      })
      .catch(() => setError('No fue posible conectar con el servidor.'))
      .finally(() => setCargando(false))
  }

  useEffect(() => {
    cargarComodidades()
  }, [])

  // ELIMINAR COMODIDAD

  const eliminarComodidad = () => {
    setEliminando(true)

    deleteComodidad(comodidadEliminar.ID_Comodidad)
      // El backend responde { ok, mensaje } tanto si sale bien como si falla
      .then((res) => {
        setResultado({
          ok: Boolean(res.ok),
          mensaje: res.mensaje || (res.ok ? 'Comodidad eliminada.' : 'No fue posible eliminar.'),
        })

        // Si se elimino, se vuelve a pedir la lista para que ya no aparezca
        if (res.ok) {
          cargarComodidades()
        }
      })
      .catch(() => setResultado({ ok: false, mensaje: 'No fue posible conectar con el servidor.' }))
      .finally(() => {
        setEliminando(false)
        setComodidadEliminar(null)
      })
  }

  // BUSCADOR DE COMODIDADES

  const comodidadesFiltradas = comodidades.filter((c) =>
    [c.ID_Comodidad, c.Nombre_Comodidad, Number(c.Estado) === 1 ? 'Activa' : 'Inactiva']
      .map((valor) => String(valor ?? ''))
      .join(' ')
      .toLowerCase()
      .includes(busqueda.trim().toLowerCase()),
  )

  // COLUMNAS DE LA TABLA

  const columns = [
    {
      key: 'ID_Comodidad',
      label: '#',
    },
    {
      key: 'Nombre_Comodidad',
      label: 'Nombre',
      render: (c) => (
        <>
          <CIcon icon={cilStar} className="me-2 text-body-secondary" />
          <strong>{c.Nombre_Comodidad}</strong>
        </>
      ),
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
            onClick={() => navigate(`/panel/comodidades/${c.ID_Comodidad}/editar`)}
          >
            Modificar
          </HotelButton>

          <HotelButton
            color="danger"
            size="sm"
            variant="outline"
            icon={cilTrash}
            onClick={() => setComodidadEliminar(c)}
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
        title="CRUD de las comodidades"
        description="Aquí encontrarás el catálogo de comodidades del hotel para poder gestionarlas."
        icon={cilStar}
        actions={
          <HotelButton
            color="primary"
            variant="outline"
            icon={cilPlus}
            onClick={() => navigate('/panel/comodidades/form')}
          >
            Crear comodidad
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
        title="Catálogo de comodidades"
        subtitle="Comodidades que se pueden asignar a los tipos de habitación"
        className="mb-4"
      >
        <div className="mb-4">
          <HotelSearch
            value={busqueda}
            placeholder="Buscar comodidad..."
            disabled={cargando || Boolean(error)}
            onChange={(e) => setBusqueda(e.target.value)}
            onClear={() => setBusqueda('')}
          />
        </div>

        {/* INDICADOR DE CARGA */}

        {cargando ? (
          <HotelLoader message="Cargando comodidades..." />
        ) : (
          !error && (
            <>
              <p className="text-body-secondary mb-3">
                Mostrando {comodidadesFiltradas.length} de {comodidades.length} comodidades.
              </p>

              <HotelTable
                columns={columns}
                data={comodidadesFiltradas}
                rowKey="ID_Comodidad"
                emptyMessage={
                  busqueda.trim()
                    ? 'No se encontraron comodidades.'
                    : 'No hay comodidades registradas.'
                }
              />
            </>
          )
        )}
      </HotelCard>

      {/* CONFIRMACION PARA ELIMINAR */}

      <HotelConfirm
        visible={comodidadEliminar !== null}
        onClose={() => setComodidadEliminar(null)}
        onConfirm={eliminarComodidad}
        loading={eliminando}
        title="Eliminar comodidad"
        message={`¿Seguro que deseas eliminar la comodidad "${comodidadEliminar?.Nombre_Comodidad ?? ''}"?`}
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

export default Comodidades
