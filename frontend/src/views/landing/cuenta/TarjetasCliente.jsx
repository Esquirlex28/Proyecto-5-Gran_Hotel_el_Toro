import React, { useEffect, useState } from 'react'

import CIcon from '@coreui/icons-react'
import { cilCreditCard, cilPlus, cilTrash } from '@coreui/icons'

import {
  HotelCard,
  HotelTable,
  HotelButton,
  HotelBadge,
  HotelConfirm,
  HotelResultModal,
  HotelAlert,
  HotelLoader,
} from '../../../components/hotel'

import { getTarjetasHuesped, deleteTarjeta } from '../../../service/api'

import ModalAgregarTarjeta from './ModalAgregarTarjeta'

const TarjetasCliente = ({ idHuesped }) => {
  const [tarjetas, setTarjetas] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  const [modalAgregar, setModalAgregar] = useState(false)
  const [claveModal, setClaveModal] = useState(0)

  const [tarjetaEliminar, setTarjetaEliminar] = useState(null)
  const [eliminando, setEliminando] = useState(false)

  const [resultado, setResultado] = useState(null)

  // OBTENER LAS TARJETAS DEL CLIENTE

  const cargarTarjetas = () => {
    getTarjetasHuesped(idHuesped)
      .then((res) => {
        if (!res.ok) {
          setError(res.mensaje)
          return
        }
        setTarjetas(res.datos)
      })
      .catch(() => setError('No fue posible conectar con el servidor.'))
      .finally(() => setCargando(false))
  }

  useEffect(() => {
    cargarTarjetas()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idHuesped])

  // AGREGAR TARJETA

  const abrirAgregar = () => {
    setClaveModal((clave) => clave + 1)
    setModalAgregar(true)
  }

  const tarjetaTerminada = (res) => {
    setResultado(res)

    if (res.ok) {
      setModalAgregar(false)
      cargarTarjetas()
    }
  }

  // ELIMINAR TARJETA

  const eliminarTarjeta = () => {
    setEliminando(true)

    deleteTarjeta(tarjetaEliminar.ID_Tarjeta)
      .then((res) => {
        setResultado({
          ok: Boolean(res.ok),
          mensaje: res.mensaje || (res.ok ? 'Tarjeta eliminada.' : 'No fue posible eliminar.'),
        })

        if (res.ok) {
          cargarTarjetas()
        }
      })
      .catch(() => setResultado({ ok: false, mensaje: 'No fue posible conectar con el servidor.' }))
      .finally(() => {
        setEliminando(false)
        setTarjetaEliminar(null)
      })
  }

  // COLUMNAS DE LA TABLA

  const columns = [
    {
      key: 'Tarjeta',
      label: 'Tarjeta',
      render: (t) => (
        <>
          <CIcon icon={cilCreditCard} className="me-2 text-body-secondary" />
          <strong>
            {t.Marca || 'Tarjeta'} •••• {t.Ultimos_Cuatro_Digitos}
          </strong>
          <div className="small text-body-secondary">{t.Nombre_Titular}</div>
        </>
      ),
    },
    {
      key: 'Tipo_Tarjeta',
      label: 'Tipo',
      render: (t) => (
        <HotelBadge color={t.Tipo_Tarjeta === 'CREDITO' ? 'primary' : 'info'}>
          {t.Tipo_Tarjeta === 'CREDITO' ? 'Crédito' : 'Débito'}
        </HotelBadge>
      ),
    },
    {
      key: 'Banco_Emisor',
      label: 'Banco',
    },
    {
      key: 'Vence',
      label: 'Vence',
      render: (t) => `${String(t.Mes_Expiracion).padStart(2, '0')}/${t.Año_Expiracion}`,
    },
    {
      key: 'acciones',
      label: '',
      className: 'text-end',
      render: (t) => (
        <HotelButton
          color="danger"
          size="sm"
          variant="outline"
          icon={cilTrash}
          onClick={() => setTarjetaEliminar(t)}
        >
          Eliminar
        </HotelButton>
      ),
    },
  ]

  return (
    <>
      <HotelCard
        title="Mis tarjetas"
        subtitle="Tarjetas guardadas para pagar sus estancias y servicios"
        actions={
          <HotelButton
            color="primary"
            variant="outline"
            size="sm"
            icon={cilPlus}
            onClick={abrirAgregar}
          >
            Agregar tarjeta
          </HotelButton>
        }
      >
        {error && (
          <HotelAlert color="danger" title="Error de conexión" className="mb-3">
            {error}
          </HotelAlert>
        )}

        {cargando ? (
          <HotelLoader message="Cargando tarjetas..." />
        ) : (
          !error && (
            <HotelTable
              columns={columns}
              data={tarjetas}
              rowKey="ID_Tarjeta"
              emptyMessage="No tiene tarjetas guardadas."
            />
          )
        )}
      </HotelCard>

      {/* MODAL PARA AGREGAR UNA TARJETA */}

      <ModalAgregarTarjeta
        key={claveModal}
        visible={modalAgregar}
        idHuesped={idHuesped}
        onClose={() => setModalAgregar(false)}
        onTerminado={tarjetaTerminada}
      />

      {/* CONFIRMACION PARA ELIMINAR */}

      <HotelConfirm
        visible={tarjetaEliminar !== null}
        onClose={() => setTarjetaEliminar(null)}
        onConfirm={eliminarTarjeta}
        loading={eliminando}
        title="Eliminar tarjeta"
        message={`¿Seguro que desea eliminar la tarjeta terminada en ${tarjetaEliminar?.Ultimos_Cuatro_Digitos ?? ''}?`}
        confirmText="Eliminar"
        cancelText="Cancelar"
        color="danger"
        icon={cilTrash}
        confirmIcon={cilTrash}
      >
        No se puede eliminar una tarjeta que ya se usó en un pago.
      </HotelConfirm>

      {/* RESULTADO DE LA PETICION */}

      <HotelResultModal resultado={resultado} onClose={() => setResultado(null)} />
    </>
  )
}

export default TarjetasCliente
