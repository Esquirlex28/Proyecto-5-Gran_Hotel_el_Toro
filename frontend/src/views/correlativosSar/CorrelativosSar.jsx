import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import CIcon from '@coreui/icons-react'
import { cilPlus, cilBarcode, cilPencil, cilTrash } from '@coreui/icons'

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

import { getCorrelativosSar, deleteCorrelativoSar } from '../../service/api'

// El backend manda las fechas DATE como texto ISO: solo se muestra la parte AAAA-MM-DD
const formatearFecha = (fecha) => (fecha ? String(fecha).slice(0, 10) : '—')

const CorrelativosSar = () => {
  const navigate = useNavigate()

  const [correlativos, setCorrelativos] = useState([])
  const [busqueda, setBusqueda] = useState('')
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  // ELIMINAR: rango seleccionado (null = confirmacion cerrada)
  const [correlativoEliminar, setCorrelativoEliminar] = useState(null)
  const [eliminando, setEliminando] = useState(false)

  // RESULTADO DEL DELETE: null = sin mostrar, { ok, mensaje } = mostrar modal
  const [resultado, setResultado] = useState(null)

  // OBTENER RANGOS SAR DESDE EL BACKEND

  const cargarCorrelativos = () => {
    getCorrelativosSar()
      .then((res) => {
        if (!res.ok) {
          setError(res.mensaje)
          return
        }
        setCorrelativos(res.datos)
      })
      .catch(() => setError('No fue posible conectar con el servidor.'))
      .finally(() => setCargando(false))
  }

  useEffect(() => {
    cargarCorrelativos()
  }, [])

  // ELIMINAR RANGO SAR

  const eliminarCorrelativo = () => {
    setEliminando(true)

    deleteCorrelativoSar(correlativoEliminar.ID_Correlativo_SAR)
      // El backend responde { ok, mensaje } tanto si sale bien como si falla
      .then((res) => {
        setResultado({
          ok: Boolean(res.ok),
          mensaje: res.mensaje || (res.ok ? 'Rango SAR eliminado.' : 'No fue posible eliminar.'),
        })

        // Si se elimino, se vuelve a pedir la lista para que ya no aparezca
        if (res.ok) {
          cargarCorrelativos()
        }
      })
      .catch(() => setResultado({ ok: false, mensaje: 'No fue posible conectar con el servidor.' }))
      .finally(() => {
        setEliminando(false)
        setCorrelativoEliminar(null)
      })
  }

  // BUSCADOR DE RANGOS SAR

  const correlativosFiltrados = correlativos.filter((c) =>
    [c.Codigo_CAI, c.Prefijo, formatearFecha(c.Fecha_Limite_Emision)]
      .map((valor) => String(valor ?? ''))
      .join(' ')
      .toLowerCase()
      .includes(busqueda.trim().toLowerCase()),
  )

  // COLUMNAS DE LA TABLA

  const columns = [
    {
      key: 'ID_Correlativo_SAR',
      label: '#',
    },
    {
      key: 'Codigo_CAI',
      label: 'CAI',
      render: (c) => (
        <>
          <CIcon icon={cilBarcode} className="me-2 text-body-secondary" />
          <strong>{c.Codigo_CAI}</strong>
        </>
      ),
    },
    {
      key: 'Prefijo',
      label: 'Prefijo',
      render: (c) => <span className="text-body-secondary">{c.Prefijo}</span>,
    },
    {
      key: 'Rango',
      label: 'Rango autorizado',
      render: (c) => (
        <>
          {c.Rango_Inicial} – {c.Rango_Final}
        </>
      ),
    },
    {
      key: 'Correlativo_Actual',
      label: 'Último emitido',
      render: (c) => (
        <>
          {c.Correlativo_Actual}
          <span className="ms-2 text-body-secondary small">
            ({c.Rango_Final - c.Correlativo_Actual} disponibles)
          </span>
        </>
      ),
    },
    {
      key: 'Fechas',
      label: 'Vigencia',
      render: (c) => (
        <span className="text-body-secondary">
          {formatearFecha(c.Fecha_Autorizacion)} al {formatearFecha(c.Fecha_Limite_Emision)}
        </span>
      ),
    },
    {
      key: 'Estado',
      label: 'Estado',
      render: (c) => (
        <HotelBadge color={Number(c.Estado) === 1 ? 'success' : 'secondary'}>
          {Number(c.Estado) === 1 ? 'Activo' : 'Inactivo'}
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
            onClick={() => navigate(`/panel/correlativossar/${c.ID_Correlativo_SAR}/editar`)}
          >
            Modificar
          </HotelButton>

          <HotelButton
            color="danger"
            size="sm"
            variant="outline"
            icon={cilTrash}
            onClick={() => setCorrelativoEliminar(c)}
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
        title="CRUD de los correlativos SAR"
        description="Aquí encontrarás los rangos de facturación autorizados por el SAR (CAI)."
        icon={cilBarcode}
        actions={
          <HotelButton
            color="primary"
            variant="outline"
            icon={cilPlus}
            onClick={() => navigate('/panel/correlativossar/form')}
          >
            Crear rango SAR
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
        title="Rangos SAR"
        subtitle="Las facturas se emiten con el rango activo más reciente"
        className="mb-4"
      >
        <div className="mb-4">
          <HotelSearch
            value={busqueda}
            placeholder="Buscar por CAI o prefijo..."
            disabled={cargando || Boolean(error)}
            onChange={(e) => setBusqueda(e.target.value)}
            onClear={() => setBusqueda('')}
          />
        </div>

        {/* INDICADOR DE CARGA */}

        {cargando ? (
          <HotelLoader message="Cargando rangos SAR..." />
        ) : (
          !error && (
            <>
              <p className="text-body-secondary mb-3">
                Mostrando {correlativosFiltrados.length} de {correlativos.length} rangos.
              </p>

              <HotelTable
                columns={columns}
                data={correlativosFiltrados}
                rowKey="ID_Correlativo_SAR"
                emptyMessage={
                  busqueda.trim() ? 'No se encontraron rangos.' : 'No hay rangos SAR registrados.'
                }
              />
            </>
          )
        )}
      </HotelCard>

      {/* CONFIRMACION PARA ELIMINAR */}

      <HotelConfirm
        visible={correlativoEliminar !== null}
        onClose={() => setCorrelativoEliminar(null)}
        onConfirm={eliminarCorrelativo}
        loading={eliminando}
        title="Eliminar rango SAR"
        message={`¿Seguro que deseas eliminar el rango con CAI "${correlativoEliminar?.Codigo_CAI ?? ''}"?`}
        confirmText="Eliminar"
        cancelText="Cancelar"
        color="danger"
        icon={cilTrash}
        confirmIcon={cilTrash}
      >
        No se puede eliminar un rango que ya tiene facturas emitidas.
      </HotelConfirm>

      {/* RESULTADO DEL DELETE */}

      <HotelResultModal resultado={resultado} onClose={() => setResultado(null)} />
    </>
  )
}

export default CorrelativosSar
