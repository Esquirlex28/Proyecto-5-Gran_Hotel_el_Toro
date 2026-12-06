import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import { cilPlus, cilCalendar, cilPencil, cilTrash } from '@coreui/icons'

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
import { HotelSeasonStatus } from '../../components/hotel/temporadas'

import { getTemporadas, deleteTemporada } from '../../service/api'
import { formatearFecha } from '../../utils/formatos'

const Temporadas = () => {
  const navigate = useNavigate()

  const [temporadas, setTemporadas] = useState([])
  const [busqueda, setBusqueda] = useState('')
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  const [temporadaEliminar, setTemporadaEliminar] = useState(null)
  const [eliminando, setEliminando] = useState(false)

  const [resultado, setResultado] = useState(null)

  // OBTENER TEMPORADAS ALTAS DESDE EL BACKEND

  const cargarTemporadas = () => {
    getTemporadas()
      .then((res) => {
        if (!res.ok) {
          setError(res.mensaje)
          return
        }
        setTemporadas(res.datos)
      })
      .catch(() => setError('No fue posible conectar con el servidor.'))
      .finally(() => setCargando(false))
  }

  useEffect(() => {
    cargarTemporadas()
  }, [])

  // ELIMINAR TEMPORADA

  const eliminarTemporada = () => {
    setEliminando(true)

    deleteTemporada(temporadaEliminar.ID_Temporada_Alta)
      .then((res) => {
        setResultado({
          ok: Boolean(res.ok),
          mensaje: res.mensaje || (res.ok ? 'Temporada eliminada.' : 'No fue posible eliminar.'),
        })

        if (res.ok) {
          cargarTemporadas()
        }
      })
      .catch(() => setResultado({ ok: false, mensaje: 'No fue posible conectar con el servidor.' }))
      .finally(() => {
        setEliminando(false)
        setTemporadaEliminar(null)
      })
  }

  // BUSCADOR DE TEMPORADAS

  const temporadasFiltradas = temporadas.filter((t) =>
    String(t.Nombre_Temporada ?? '')
      .toLowerCase()
      .includes(busqueda.trim().toLowerCase()),
  )

  // COLUMNAS DE LA TABLA

  const columns = [
    {
      key: 'ID_Temporada_Alta',
      label: '#',
    },
    {
      key: 'Nombre_Temporada',
      label: 'Temporada',
      render: (t) => <strong>{t.Nombre_Temporada}</strong>,
    },
    {
      key: 'Fechas',
      label: 'Vigencia',
      render: (t) => (
        <span className="text-body-secondary">
          {formatearFecha(t.Fecha_Inicio)} al {formatearFecha(t.Fecha_Fin)}
        </span>
      ),
    },
    {
      key: 'Estado',
      label: 'Estado',
      render: (t) => (
        <HotelSeasonStatus
          fechaInicio={String(t.Fecha_Inicio).slice(0, 10)}
          fechaFin={String(t.Fecha_Fin).slice(0, 10)}
          activo={Number(t.Estado) === 1}
        />
      ),
    },
    {
      key: 'acciones',
      label: 'Acciones',
      className: 'text-center',
      render: (t) => (
        <div className="d-flex flex-wrap justify-content-center gap-2">
          <HotelButton
            color="primary"
            size="sm"
            variant="outline"
            icon={cilPencil}
            onClick={() => navigate(`/panel/temporadas/${t.ID_Temporada_Alta}/editar`)}
          >
            Modificar
          </HotelButton>

          <HotelButton
            color="danger"
            size="sm"
            variant="outline"
            icon={cilTrash}
            onClick={() => setTemporadaEliminar(t)}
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
        title="CRUD de las temporadas altas"
        description="Aquí encontrarás las fechas en las que se cobra la tarifa de temporada alta."
        icon={cilCalendar}
        actions={
          <HotelButton
            color="primary"
            variant="outline"
            icon={cilPlus}
            onClick={() => navigate('/panel/temporadas/form')}
          >
            Crear temporada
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
        title="Temporadas altas"
        subtitle="Las noches dentro de una temporada activa se cobran con la tarifa de temporada alta"
        className="mb-4"
      >
        <div className="mb-4">
          <HotelSearch
            value={busqueda}
            placeholder="Buscar por nombre de temporada..."
            disabled={cargando || Boolean(error)}
            onChange={(e) => setBusqueda(e.target.value)}
            onClear={() => setBusqueda('')}
          />
        </div>

        {/* INDICADOR DE CARGA */}

        {cargando ? (
          <HotelLoader message="Cargando temporadas..." />
        ) : (
          !error && (
            <>
              <p className="text-body-secondary mb-3">
                Mostrando {temporadasFiltradas.length} de {temporadas.length} temporadas.
              </p>

              <HotelTable
                columns={columns}
                data={temporadasFiltradas}
                rowKey="ID_Temporada_Alta"
                emptyMessage={
                  busqueda.trim()
                    ? 'No se encontraron temporadas.'
                    : 'No hay temporadas registradas.'
                }
              />
            </>
          )
        )}
      </HotelCard>

      {/* CONFIRMACION PARA ELIMINAR */}

      <HotelConfirm
        visible={temporadaEliminar !== null}
        onClose={() => setTemporadaEliminar(null)}
        onConfirm={eliminarTemporada}
        loading={eliminando}
        title="Eliminar temporada"
        message={`¿Seguro que deseas eliminar la temporada "${temporadaEliminar?.Nombre_Temporada ?? ''}"?`}
        confirmText="Eliminar"
        cancelText="Cancelar"
        color="danger"
        icon={cilTrash}
        confirmIcon={cilTrash}
      />

      {/* RESULTADO DEL DELETE */}

      <HotelResultModal resultado={resultado} onClose={() => setResultado(null)} />
    </>
  )
}

export default Temporadas
