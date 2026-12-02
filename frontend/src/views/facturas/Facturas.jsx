import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import CIcon from '@coreui/icons-react'
import { cilDescription, cilMagnifyingGlass } from '@coreui/icons'

import {
  HotelPageHeader,
  HotelButton,
  HotelCard,
  HotelTable,
  HotelSearch,
  HotelBadge,
  HotelPagination,
  HotelAlert,
  HotelLoader,
} from '../../components/hotel'

import { getFacturas } from '../../service/api'

const FACTURAS_POR_PAGINA = 10

const formatearFecha = (fecha) => (fecha ? String(fecha).split('T')[0] : '—')

const formatearMoneda = (monto) =>
  Number(monto || 0).toLocaleString('es-HN', { style: 'currency', currency: 'HNL' })

const calcularPendiente = (f) => Number(f.Saldo_Pagar) - Number(f.Total_Pagado)

const Facturas = () => {
  const navigate = useNavigate()

  const [facturas, setFacturas] = useState([])
  const [busqueda, setBusqueda] = useState('')
  const [pagina, setPagina] = useState(1)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  // OBTENER FACTURAS DESDE EL BACKEND

  useEffect(() => {
    getFacturas()
      .then((res) => {
        if (!res.ok) {
          setError(res.mensaje)
          return
        }
        setFacturas(res.datos)
      })
      .catch(() => setError('No fue posible conectar con el servidor.'))
      .finally(() => setCargando(false))
  }, [])

  // BUSCADOR DE FACTURAS

  const facturasFiltradas = facturas.filter((f) =>
    [f.Numero_Factura, f.Cliente, f.RTN, f.Numero_Habitacion]
      .map((valor) => String(valor ?? ''))
      .join(' ')
      .toLowerCase()
      .includes(busqueda.trim().toLowerCase()),
  )

  const facturasPagina = facturasFiltradas.slice(
    (pagina - 1) * FACTURAS_POR_PAGINA,
    pagina * FACTURAS_POR_PAGINA,
  )

  // COLUMNAS DE LA TABLA

  const columns = [
    {
      key: 'Numero_Factura',
      label: 'Número',
      render: (f) => (
        <>
          <CIcon icon={cilDescription} className="me-2 text-body-secondary" />
          <strong>{f.Numero_Factura}</strong>
        </>
      ),
    },
    {
      key: 'Fecha_Emision',
      label: 'Fecha',
      render: (f) => <span className="text-body-secondary">{formatearFecha(f.Fecha_Emision)}</span>,
    },
    {
      key: 'Cliente',
      label: 'Cliente',
      render: (f) => (
        <>
          {f.Cliente}
          {f.RTN && <div className="small text-body-secondary">RTN {f.RTN}</div>}
        </>
      ),
    },
    {
      key: 'Numero_Habitacion',
      label: 'Habitación',
      render: (f) => `#${f.Numero_Habitacion}`,
    },
    {
      key: 'Total',
      label: 'Total',
      render: (f) => <strong>{formatearMoneda(f.Total)}</strong>,
    },
    {
      key: 'Estado',
      label: 'Estado',
      render: (f) =>
        calcularPendiente(f) > 0 ? (
          <HotelBadge color="warning">Pendiente {formatearMoneda(calcularPendiente(f))}</HotelBadge>
        ) : (
          <HotelBadge color="success">Pagada</HotelBadge>
        ),
    },
    {
      key: 'acciones',
      label: 'Acciones',
      className: 'text-center',
      render: (f) => (
        <HotelButton
          color="primary"
          size="sm"
          variant="outline"
          icon={cilMagnifyingGlass}
          onClick={() => navigate(`/panel/facturas/${f.ID_Factura}`)}
        >
          Ver detalle
        </HotelButton>
      ),
    },
  ]

  return (
    <>
      {/* ENCABEZADO PRINCIPAL */}

      <HotelPageHeader
        title="Facturas emitidas"
        description="Aquí encontrarás el historial de facturas fiscales emitidas por el hotel."
        icon={cilDescription}
      />

      {/* MENSAJE DE ERROR */}

      {error && (
        <HotelAlert color="danger" title="Error de conexión" className="mb-4">
          {error}
        </HotelAlert>
      )}

      {/* TARJETA CON BUSCADOR Y TABLA */}

      <HotelCard
        title="Historial de facturas"
        subtitle="Se emiten al hacer el check-out de una estancia"
        className="mb-4"
      >
        <div className="mb-4">
          <HotelSearch
            value={busqueda}
            placeholder="Buscar por número, cliente, RTN o habitación..."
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
          <HotelLoader message="Cargando facturas..." />
        ) : (
          !error && (
            <>
              <HotelTable
                columns={columns}
                data={facturasPagina}
                rowKey="ID_Factura"
                emptyMessage={
                  busqueda.trim() ? 'No se encontraron facturas.' : 'No hay facturas emitidas.'
                }
              />

              {/* PAGINACION */}

              <HotelPagination
                currentPage={pagina}
                totalItems={facturasFiltradas.length}
                pageSize={FACTURAS_POR_PAGINA}
                onPageChange={setPagina}
                className="mt-3"
              />
            </>
          )
        )}
      </HotelCard>
    </>
  )
}

export default Facturas
