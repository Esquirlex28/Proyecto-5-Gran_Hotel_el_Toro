import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import CIcon from '@coreui/icons-react'
import { cilPlus, cilTags, cilPeople, cilPencil, cilTrash, cilStar } from '@coreui/icons'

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

import { getTiposHabitacion, deleteTipoHabitacion } from '../../service/api'

import ComodidadesTipoModal from './ComodidadesTipoModal'

const TipoHabitacion = () => {
  const navigate = useNavigate()

  const [tipos, setTipos] = useState([])
  const [busqueda, setBusqueda] = useState('')
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  // TIPO CUYAS COMODIDADES SE ESTAN VIENDO (null = ventana cerrada)
  const [tipoComodidades, setTipoComodidades] = useState(null)

  // ELIMINAR: tipo seleccionado (null = confirmacion cerrada)
  const [tipoEliminar, setTipoEliminar] = useState(null)
  const [eliminando, setEliminando] = useState(false)

  // RESULTADO DEL DELETE: null = sin mostrar, { ok, mensaje } = mostrar modal
  const [resultado, setResultado] = useState(null)

  // OBTENER TIPOS DE HABITACION DESDE EL BACKEND

  const cargarTipos = () => {
    getTiposHabitacion()
      .then((res) => {
        if (!res.ok) {
          setError(res.mensaje)
          return
        }
        setTipos(res.datos)
      })
      .catch(() => setError('No fue posible conectar con el servidor.'))
      .finally(() => setCargando(false))
  }

  useEffect(() => {
    cargarTipos()
  }, [])

  // ELIMINAR TIPO DE HABITACION

  const eliminarTipo = () => {
    setEliminando(true)

    deleteTipoHabitacion(tipoEliminar.ID_Tipo_Habitacion)
      // El backend responde { ok, mensaje } tanto si sale bien como si falla
      .then((res) => {
        setResultado({
          ok: Boolean(res.ok),
          mensaje: res.mensaje || (res.ok ? 'Tipo eliminado.' : 'No fue posible eliminar.'),
        })

        // Si se elimino, se vuelve a pedir la lista para que ya no aparezca
        if (res.ok) {
          cargarTipos()
        }
      })
      .catch(() => setResultado({ ok: false, mensaje: 'No fue posible conectar con el servidor.' }))
      .finally(() => {
        setEliminando(false)
        setTipoEliminar(null)
      })
  }

  // BUSCADOR DE TIPOS DE HABITACION

  const tiposFiltrados = tipos.filter((t) =>
    [t.ID_Tipo_Habitacion, t.Nombre_Tipo, t.Capacidad_Maxima, t.Tarifa_Base]
      .map((valor) => String(valor ?? ''))
      .join(' ')
      .toLowerCase()
      .includes(busqueda.trim().toLowerCase()),
  )

  // COLUMNAS DE LA TABLA

  const columns = [
    {
      key: 'ID_Tipo_Habitacion',
      label: '#',
    },
    {
      key: 'Nombre_Tipo',
      label: 'Nombre',
      render: (t) => (
        <>
          <CIcon icon={cilTags} className="me-2 text-body-secondary" />
          <strong>{t.Nombre_Tipo}</strong>
        </>
      ),
    },
    {
      key: 'Capacidad_Maxima',
      label: 'Capacidad máxima',
      render: (t) => (
        <>
          <CIcon icon={cilPeople} className="me-2 text-body-secondary" />
          {t.Capacidad_Maxima}
        </>
      ),
    },
    {
      key: 'Tarifa_Base',
      label: 'Tarifa base',
      render: (t) => (
        <>
          <span className="me-1 text-body-secondary">L</span>
          {Number(t.Tarifa_Base).toFixed(2)}
        </>
      ),
    },
    {
      key: 'acciones',
      label: 'Acciones',
      className: 'text-center',
      render: (t) => (
        <div className="d-flex flex-wrap justify-content-center gap-2">
          <HotelButton
            color="info"
            size="sm"
            variant="outline"
            icon={cilStar}
            onClick={() => setTipoComodidades(t)}
          >
            Comodidades
          </HotelButton>

          <HotelButton
            color="primary"
            size="sm"
            variant="outline"
            icon={cilPencil}
            onClick={() => navigate(`/panel/tipohabitacion/${t.ID_Tipo_Habitacion}/editar`)}
          >
            Modificar
          </HotelButton>

          <HotelButton
            color="danger"
            size="sm"
            variant="outline"
            icon={cilTrash}
            onClick={() => setTipoEliminar(t)}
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
        title="CRUD de los tipos de habitación"
        description="Aquí encontrarás todos los tipos de habitación existentes para poder gestionarlos."
        icon={cilTags}
        actions={
          <HotelButton
            color="primary"
            variant="outline"
            icon={cilPlus}
            onClick={() => navigate('/panel/tipohabitacion/form')}
          >
            Crear tipo de habitación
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
        title="Tipos de habitación"
        subtitle="Listado de los tipos de habitación del hotel"
        className="mb-4"
      >
        <div className="mb-4">
          <HotelSearch
            value={busqueda}
            placeholder="Buscar tipo de habitación..."
            disabled={cargando || Boolean(error)}
            onChange={(e) => setBusqueda(e.target.value)}
            onClear={() => setBusqueda('')}
          />
        </div>

        {/* INDICADOR DE CARGA */}

        {cargando ? (
          <HotelLoader message="Cargando tipos de habitación..." />
        ) : (
          !error && (
            <>
              <p className="text-body-secondary mb-3">
                Mostrando {tiposFiltrados.length} de {tipos.length} tipos de habitación.
              </p>

              <HotelTable
                columns={columns}
                data={tiposFiltrados}
                rowKey="ID_Tipo_Habitacion"
                emptyMessage={
                  busqueda.trim()
                    ? 'No se encontraron tipos de habitación.'
                    : 'No hay tipos de habitación registrados.'
                }
              />
            </>
          )
        )}
      </HotelCard>

      {/* VENTANA DE COMODIDADES (solo existe mientras hay un tipo seleccionado) */}

      {tipoComodidades && (
        <ComodidadesTipoModal tipo={tipoComodidades} onClose={() => setTipoComodidades(null)} />
      )}

      {/* CONFIRMACION PARA ELIMINAR */}

      <HotelConfirm
        visible={tipoEliminar !== null}
        onClose={() => setTipoEliminar(null)}
        onConfirm={eliminarTipo}
        loading={eliminando}
        title="Eliminar tipo de habitación"
        message={`¿Seguro que deseas eliminar el tipo "${tipoEliminar?.Nombre_Tipo ?? ''}"?`}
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

export default TipoHabitacion
