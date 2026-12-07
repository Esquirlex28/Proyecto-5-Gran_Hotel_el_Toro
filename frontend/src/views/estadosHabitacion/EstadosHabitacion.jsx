import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import CIcon from '@coreui/icons-react'
import { cilPlus, cilFlagAlt, cilPencil, cilTrash } from '@coreui/icons'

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

import { getEstadosHabitacion, deleteEstadoHabitacion } from '../../service/api'

// IDs de los estados que usa el sistema (los mismos que protege el backend)
const ESTADOS_SISTEMA = [1, 2, 3, 4, 6]

const EstadosHabitacion = () => {
  const navigate = useNavigate()

  const [estados, setEstados] = useState([])
  const [busqueda, setBusqueda] = useState('')
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  // ELIMINAR: estado seleccionado (null = confirmacion cerrada)
  const [estadoEliminar, setEstadoEliminar] = useState(null)
  const [eliminando, setEliminando] = useState(false)

  // RESULTADO DEL DELETE: null = sin mostrar, { ok, mensaje } = mostrar modal
  const [resultado, setResultado] = useState(null)

  // OBTENER ESTADOS DESDE EL BACKEND

  const cargarEstados = () => {
    getEstadosHabitacion()
      .then((res) => {
        if (!res.ok) {
          setError(res.mensaje)
          return
        }
        setEstados(res.datos)
      })
      .catch(() => setError('No fue posible conectar con el servidor.'))
      .finally(() => setCargando(false))
  }

  useEffect(() => {
    cargarEstados()
  }, [])

  // ELIMINAR ESTADO

  const eliminarEstado = () => {
    setEliminando(true)

    deleteEstadoHabitacion(estadoEliminar.ID_Estado_Habitacion)
      // El backend responde { ok, mensaje } tanto si sale bien como si falla
      .then((res) => {
        setResultado({
          ok: Boolean(res.ok),
          mensaje: res.mensaje || (res.ok ? 'Estado eliminado.' : 'No fue posible eliminar.'),
        })

        // Si se elimino, se vuelve a pedir la lista para que ya no aparezca
        if (res.ok) {
          cargarEstados()
        }
      })
      .catch(() => setResultado({ ok: false, mensaje: 'No fue posible conectar con el servidor.' }))
      .finally(() => {
        setEliminando(false)
        setEstadoEliminar(null)
      })
  }

  // BUSCADOR DE ESTADOS

  const estadosFiltrados = estados.filter((e) =>
    [e.ID_Estado_Habitacion, e.Nombre_Estado, e.Observaciones]
      .map((valor) => String(valor ?? ''))
      .join(' ')
      .toLowerCase()
      .includes(busqueda.trim().toLowerCase()),
  )

  // COLUMNAS DE LA TABLA

  const columns = [
    {
      key: 'ID_Estado_Habitacion',
      label: '#',
    },
    {
      key: 'Nombre_Estado',
      label: 'Nombre',
      render: (e) => (
        <>
          <CIcon icon={cilFlagAlt} className="me-2 text-body-secondary" />
          <strong>{e.Nombre_Estado}</strong>
        </>
      ),
    },
    {
      key: 'Observaciones',
      label: 'Observaciones',
      render: (e) => <span className="text-body-secondary">{e.Observaciones || '—'}</span>,
    },
    {
      key: 'acciones',
      label: 'Acciones',
      className: 'text-center',
      render: (e) =>
        // Los estados del sistema no se pueden modificar ni eliminar (el backend los rechaza)
        ESTADOS_SISTEMA.includes(Number(e.ID_Estado_Habitacion)) ? (
          <span className="text-body-secondary">Estado del sistema</span>
        ) : (
          <div className="d-flex flex-wrap justify-content-center gap-2">
            <HotelButton
              color="primary"
              size="sm"
              variant="outline"
              icon={cilPencil}
              onClick={() => navigate(`/panel/estadoshabitacion/${e.ID_Estado_Habitacion}/editar`)}
            >
              Modificar
            </HotelButton>

            <HotelButton
              color="danger"
              size="sm"
              variant="outline"
              icon={cilTrash}
              onClick={() => setEstadoEliminar(e)}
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
        title="CRUD de los estados de habitación"
        description="Aquí encontrarás todos los estados de habitación para poder gestionarlos."
        icon={cilFlagAlt}
        actions={
          <HotelButton
            color="primary"
            variant="outline"
            icon={cilPlus}
            onClick={() => navigate('/panel/estadoshabitacion/form')}
          >
            Crear estado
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
        title="Estados de habitación"
        subtitle="Estados en los que puede estar una habitación"
        className="mb-4"
      >
        <div className="mb-4">
          <HotelSearch
            value={busqueda}
            placeholder="Buscar estado..."
            disabled={cargando || Boolean(error)}
            onChange={(e) => setBusqueda(e.target.value)}
            onClear={() => setBusqueda('')}
          />
        </div>

        {/* INDICADOR DE CARGA */}

        {cargando ? (
          <HotelLoader message="Cargando estados de habitación..." />
        ) : (
          !error && (
            <>
              <p className="text-body-secondary mb-3">
                Mostrando {estadosFiltrados.length} de {estados.length} estados.
              </p>

              <HotelTable
                columns={columns}
                data={estadosFiltrados}
                rowKey="ID_Estado_Habitacion"
                emptyMessage={
                  busqueda.trim() ? 'No se encontraron estados.' : 'No hay estados registrados.'
                }
              />
            </>
          )
        )}
      </HotelCard>

      {/* CONFIRMACION PARA ELIMINAR */}

      <HotelConfirm
        visible={estadoEliminar !== null}
        onClose={() => setEstadoEliminar(null)}
        onConfirm={eliminarEstado}
        loading={eliminando}
        title="Eliminar estado de habitación"
        message={`¿Seguro que deseas eliminar el estado "${estadoEliminar?.Nombre_Estado ?? ''}"?`}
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

export default EstadosHabitacion
