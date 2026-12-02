import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import CIcon from '@coreui/icons-react'
import { cilMoney, cilDescription, cilTrash } from '@coreui/icons'

import {
  HotelPageHeader,
  HotelButton,
  HotelCard,
  HotelTable,
  HotelSearch,
  HotelPagination,
  HotelConfirm,
  HotelResultModal,
  HotelAlert,
  HotelLoader,
} from '../../components/hotel'

import { getPagos, deletePago } from '../../service/api'

const PAGOS_POR_PAGINA = 10

const formatearFecha = (fecha) => (fecha ? String(fecha).split('T')[0] : '—')

const formatearMoneda = (monto) =>
  Number(monto || 0).toLocaleString('es-HN', { style: 'currency', currency: 'HNL' })

const Pagos = () => {
  const navigate = useNavigate()

  const [pagos, setPagos] = useState([])
  const [busqueda, setBusqueda] = useState('')
  const [pagina, setPagina] = useState(1)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  const [pagoEliminar, setPagoEliminar] = useState(null)
  const [eliminando, setEliminando] = useState(false)

  const [resultado, setResultado] = useState(null)

  // OBTENER PAGOS DESDE EL BACKEND

  const cargarPagos = () => {
    getPagos()
      .then((res) => {
        if (!res.ok) {
          setError(res.mensaje)
          return
        }
        setPagos(res.datos)
      })
      .catch(() => setError('No fue posible conectar con el servidor.'))
      .finally(() => setCargando(false))
  }

  useEffect(() => {
    cargarPagos()
  }, [])

  // ELIMINAR PAGO

  const eliminarPago = () => {
    setEliminando(true)

    deletePago(pagoEliminar.ID_Pago_Factura)
      .then((res) => {
        setResultado({
          ok: Boolean(res.ok),
          mensaje: res.mensaje || (res.ok ? 'Pago eliminado.' : 'No fue posible eliminar.'),
        })

        if (res.ok) {
          cargarPagos()
        }
      })
      .catch(() => setResultado({ ok: false, mensaje: 'No fue posible conectar con el servidor.' }))
      .finally(() => {
        setEliminando(false)
        setPagoEliminar(null)
      })
  }

  // BUSCADOR DE PAGOS

  const pagosFiltrados = pagos.filter((p) =>
    [p.Numero_Factura, p.Huesped, formatearFecha(p.Fecha_Pago)]
      .map((valor) => String(valor ?? ''))
      .join(' ')
      .toLowerCase()
      .includes(busqueda.trim().toLowerCase()),
  )

  const pagosPagina = pagosFiltrados.slice(
    (pagina - 1) * PAGOS_POR_PAGINA,
    pagina * PAGOS_POR_PAGINA,
  )

  // COLUMNAS DE LA TABLA

  const columns = [
    {
      key: 'ID_Pago_Factura',
      label: '#',
    },
    {
      key: 'Fecha_Pago',
      label: 'Fecha',
      render: (p) => <span className="text-body-secondary">{formatearFecha(p.Fecha_Pago)}</span>,
    },
    {
      key: 'Numero_Factura',
      label: 'Factura',
      render: (p) => (
        <>
          <CIcon icon={cilDescription} className="me-2 text-body-secondary" />
          <strong>{p.Numero_Factura}</strong>
        </>
      ),
    },
    {
      key: 'Huesped',
      label: 'Huésped',
    },
    {
      key: 'Monto_Total',
      label: 'Monto',
      render: (p) => <strong>{formatearMoneda(p.Monto_Total)}</strong>,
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
            icon={cilDescription}
            onClick={() => navigate(`/panel/facturas/${p.ID_Factura}`)}
          >
            Ver factura
          </HotelButton>

          <HotelButton
            color="danger"
            size="sm"
            variant="outline"
            icon={cilTrash}
            onClick={() => setPagoEliminar(p)}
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
        title="Pagos registrados"
        description="Aquí encontrarás todos los pagos aplicados a las facturas. Para registrar un pago, abre la factura."
        icon={cilMoney}
      />

      {/* MENSAJE DE ERROR */}

      {error && (
        <HotelAlert color="danger" title="Error de conexión" className="mb-4">
          {error}
        </HotelAlert>
      )}

      {/* TARJETA CON BUSCADOR Y TABLA */}

      <HotelCard
        title="Historial de pagos"
        subtitle="Un pago puede combinar varios métodos"
        className="mb-4"
      >
        <div className="mb-4">
          <HotelSearch
            value={busqueda}
            placeholder="Buscar por factura, huésped o fecha..."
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
          <HotelLoader message="Cargando pagos..." />
        ) : (
          !error && (
            <>
              <HotelTable
                columns={columns}
                data={pagosPagina}
                rowKey="ID_Pago_Factura"
                emptyMessage={
                  busqueda.trim() ? 'No se encontraron pagos.' : 'No hay pagos registrados.'
                }
              />

              {/* PAGINACION */}

              <HotelPagination
                currentPage={pagina}
                totalItems={pagosFiltrados.length}
                pageSize={PAGOS_POR_PAGINA}
                onPageChange={setPagina}
                className="mt-3"
              />
            </>
          )
        )}
      </HotelCard>

      {/* CONFIRMACION PARA ELIMINAR */}

      <HotelConfirm
        visible={pagoEliminar !== null}
        onClose={() => setPagoEliminar(null)}
        onConfirm={eliminarPago}
        loading={eliminando}
        title="Eliminar pago"
        message={`¿Seguro que deseas eliminar el pago de ${formatearMoneda(pagoEliminar?.Monto_Total)} de la factura ${pagoEliminar?.Numero_Factura ?? ''}?`}
        confirmText="Eliminar"
        cancelText="Cancelar"
        color="danger"
        icon={cilTrash}
        confirmIcon={cilTrash}
      >
        La factura vuelve a quedar con ese saldo pendiente.
      </HotelConfirm>

      {/* RESULTADO DEL DELETE */}

      <HotelResultModal resultado={resultado} onClose={() => setResultado(null)} />
    </>
  )
}

export default Pagos
