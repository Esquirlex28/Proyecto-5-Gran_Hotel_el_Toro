import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import CIcon from '@coreui/icons-react'
import { cilPlus, cilBuilding, cilBed, cilPencil, cilTrash } from '@coreui/icons'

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
} from '../../components/hotel'

import { getPisos, deletePiso } from '../../service/api'

const Pisos = () => {
  const navigate = useNavigate()

  const [pisos, setPisos] = useState([])
  const [busqueda, setBusqueda] = useState('')
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  // ELIMINAR: piso seleccionado (null = confirmacion cerrada)
  const [pisoEliminar, setPisoEliminar] = useState(null)
  const [eliminando, setEliminando] = useState(false)

  // RESULTADO DEL DELETE: null = sin mostrar, { ok, mensaje } = mostrar modal
  const [resultado, setResultado] = useState(null)

  // OBTENER PISOS DESDE EL BACKEND

  const cargarPisos = () => {
    getPisos()
      .then((res) => {
        if (!res.ok) {
          setError(res.mensaje)
          return
        }
        setPisos(res.datos)
      })
      .catch(() => setError('No fue posible conectar con el servidor.'))
      .finally(() => setCargando(false))
  }

  useEffect(() => {
    cargarPisos()
  }, [])

  // ELIMINAR PISO

  const eliminarPiso = () => {
    setEliminando(true)

    deletePiso(pisoEliminar.ID_Piso)
      // El backend responde { ok, mensaje } tanto si sale bien como si falla
      .then((res) => {
        setResultado({
          ok: Boolean(res.ok),
          mensaje: res.mensaje || (res.ok ? 'Piso eliminado.' : 'No fue posible eliminar.'),
        })

        // Si se elimino, se vuelve a pedir la lista para que ya no aparezca
        if (res.ok) {
          cargarPisos()
        }
      })
      .catch(() => setResultado({ ok: false, mensaje: 'No fue posible conectar con el servidor.' }))
      .finally(() => {
        setEliminando(false)
        setPisoEliminar(null)
      })
  }

  // BUSCADOR DE PISOS

  const pisosFiltrados = pisos.filter((p) =>
    [p.Codigo_Piso, p.Nombre_Piso, p.Capacidad_Habitaciones, p.Observaciones]
      .map((valor) => String(valor ?? ''))
      .join(' ')
      .toLowerCase()
      .includes(busqueda.trim().toLowerCase()),
  )

  // COLUMNAS DE LA TABLA

  const columns = [
    {
      key: 'Codigo_Piso',
      label: 'Código',
    },
    {
      key: 'Nombre_Piso',
      label: 'Nombre',
      render: (p) => (
        <>
          <CIcon icon={cilBuilding} className="me-2 text-body-secondary" />
          <strong>{p.Nombre_Piso}</strong>
        </>
      ),
    },
    {
      key: 'Capacidad_Habitaciones',
      label: 'Capacidad de habitaciones',
      render: (p) => (
        <>
          <CIcon icon={cilBed} className="me-2 text-body-secondary" />
          {p.Capacidad_Habitaciones}
        </>
      ),
    },
    {
      key: 'Observaciones',
      label: 'Observaciones',
      render: (p) => <span className="text-body-secondary">{p.Observaciones || '—'}</span>,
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
            onClick={() => navigate(`/panel/pisos/${p.ID_Piso}/editar`)}
          >
            Modificar
          </HotelButton>

          <HotelButton
            color="danger"
            size="sm"
            variant="outline"
            icon={cilTrash}
            onClick={() => setPisoEliminar(p)}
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
        title="CRUD de los pisos"
        description="Aquí encontrarás todos los pisos del hotel para poder gestionarlos."
        icon={cilBuilding}
        actions={
          <HotelButton
            color="primary"
            variant="outline"
            icon={cilPlus}
            onClick={() => navigate('/panel/pisos/form')}
          >
            Crear piso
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
        title="Pisos del hotel"
        subtitle="Listado de los pisos y sus características"
        className="mb-4"
      >
        <div className="mb-4">
          <HotelSearch
            value={busqueda}
            placeholder="Buscar piso..."
            disabled={cargando || Boolean(error)}
            onChange={(e) => setBusqueda(e.target.value)}
            onClear={() => setBusqueda('')}
          />
        </div>

        {/* INDICADOR DE CARGA */}

        {cargando ? (
          <HotelLoader message="Cargando pisos del hotel..." />
        ) : (
          !error && (
            <>
              <p className="text-body-secondary mb-3">
                Mostrando {pisosFiltrados.length} de {pisos.length} pisos.
              </p>

              <HotelTable
                columns={columns}
                data={pisosFiltrados}
                rowKey="ID_Piso"
                emptyMessage={
                  busqueda.trim() ? 'No se encontraron pisos.' : 'No hay pisos registrados.'
                }
              />
            </>
          )
        )}
      </HotelCard>

      {/* CONFIRMACION PARA ELIMINAR */}

      <HotelConfirm
        visible={pisoEliminar !== null}
        onClose={() => setPisoEliminar(null)}
        onConfirm={eliminarPiso}
        loading={eliminando}
        title="Eliminar piso"
        message={`¿Seguro que deseas eliminar el piso "${pisoEliminar?.Nombre_Piso ?? ''}"?`}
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

export default Pisos
