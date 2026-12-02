import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { CRow, CCol } from '@coreui/react'

import { cilArrowLeft, cilCheckAlt, cilMoney } from '@coreui/icons'

import {
  getFactura,
  getPagosFactura,
  getMetodosPagoActivos,
  getClientes,
  getTarjetasHuesped,
  postPago,
} from '../../service/api'

import {
  HotelPageHeader,
  HotelButton,
  HotelAlert,
  HotelLoader,
  HotelResultModal,
} from '../../components/hotel'

import { PaymentForm, PaymentBreakdown, PaymentBalance } from '../../components/hotel/pagos'

const TIPOS_TARJETA = {
  TCR: 'CREDITO',
  TDB: 'DEBITO',
}

const RegistrarPago = () => {
  const { idFactura } = useParams()
  const navigate = useNavigate()

  const [factura, setFactura] = useState(null)
  const [saldoPendiente, setSaldoPendiente] = useState(0)
  const [metodos, setMetodos] = useState([])
  const [idHuesped, setIdHuesped] = useState(null)
  const [tarjetas, setTarjetas] = useState([])

  const [lineas, setLineas] = useState([])

  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [guardando, setGuardando] = useState(false)
  const [resultado, setResultado] = useState(null)

  // OBTENER FACTURA, SALDO, METODOS DE PAGO Y EL HUESPED

  useEffect(() => {
    Promise.all([
      getFactura(idFactura),
      getPagosFactura(idFactura),
      getMetodosPagoActivos(),
      getClientes(),
    ])
      .then(([resFactura, resPagos, resMetodos, resClientes]) => {
        const fallo = [resFactura, resPagos, resMetodos, resClientes].find((r) => !r.ok)
        if (fallo) {
          setError(fallo.mensaje)
          return
        }

        const documento = resFactura.datos.Documento
        const huesped = resClientes.datos.find(
          (c) => c.DNI === documento || c.Pasaporte === documento,
        )

        if (!huesped) {
          setError('No se encontró el huésped de esta factura.')
          return
        }

        setFactura(resFactura.datos)
        setSaldoPendiente(Number(resPagos.datos.Saldo_Pendiente))
        setIdHuesped(huesped.ID_Huesped)

        setMetodos(
          resMetodos.datos.map((m) => ({
            id: m.ID_Metodo_Pago,
            nombre: m.Nombre_Metodo,
            estado: m.Estado,
            tipo: m.Codigo === 'EFE' ? 'EFECTIVO' : m.Codigo,
            tipoTarjeta: TIPOS_TARJETA[m.Codigo] ?? null,
            requiereReferencia: m.Codigo !== 'EFE' && !TIPOS_TARJETA[m.Codigo],
          })),
        )

        return getTarjetasHuesped(huesped.ID_Huesped).then((resTarjetas) => {
          if (!resTarjetas.ok) return

          setTarjetas(
            resTarjetas.datos.map((t) => ({
              id: t.ID_Tarjeta,
              tipo: t.Tipo_Tarjeta,
              etiqueta: `${t.Marca || 'Tarjeta'} •••• ${t.Ultimos_Cuatro_Digitos}`,
            })),
          )
        })
      })
      .catch(() => setError('No fue posible conectar con el servidor.'))
      .finally(() => setCargando(false))
  }, [idFactura])

  // TOTALES DEL PAGO QUE SE ESTA ARMANDO

  const totalLineas = lineas.reduce((suma, l) => suma + Number(l.monto), 0)
  const restante = Math.round((saldoPendiente - totalLineas) * 100) / 100

  // AGREGAR Y QUITAR LINEAS

  const agregarLinea = (linea) => {
    setLineas((prev) => [...prev, { ...linea, id: Date.now() }])
  }

  const quitarLinea = (linea) => {
    setLineas((prev) => prev.filter((l) => l.id !== linea.id))
  }

  // CONFIRMAR EL PAGO

  const confirmarPago = () => {
    const peticionPago = {
      ID_Factura: Number(idFactura),
      ID_Huesped: idHuesped,
      detalles: lineas.map((l) => ({
        ID_Metodo_Pago: l.metodoId,
        Monto_Pagado: l.monto,
        Monto_Recibido: l.recibido,
        Numero_Referencia: l.esTarjeta ? null : l.referencia,
        Codigo_Autorizacion: l.esTarjeta ? l.referencia : null,
        ID_Tarjeta: l.idTarjeta,
      })),
    }

    setGuardando(true)

    postPago(peticionPago)
      .then((res) => {
        setResultado({
          ok: Boolean(res.ok),
          mensaje:
            res.mensaje || (res.ok ? 'Pago registrado.' : 'No fue posible registrar el pago.'),
        })
      })
      .catch(() => setResultado({ ok: false, mensaje: 'No fue posible conectar con el servidor.' }))
      .finally(() => setGuardando(false))
  }

  const cerrarModal = () => {
    const exito = resultado?.ok

    setResultado(null)

    if (exito) {
      navigate(`/panel/facturas/${idFactura}`)
    }
  }

  const botonVolver = (
    <HotelButton
      color="secondary"
      variant="outline"
      icon={cilArrowLeft}
      onClick={() => navigate(`/panel/facturas/${idFactura}`)}
    >
      Volver a la factura
    </HotelButton>
  )

  // INDICADOR DE CARGA

  if (cargando) {
    return <HotelLoader message="Cargando información de la factura..." />
  }

  // ERROR DE CONEXION

  if (error) {
    return (
      <>
        {botonVolver}

        <HotelAlert color="danger" title="Error" className="mt-4">
          {error}
        </HotelAlert>
      </>
    )
  }

  return (
    <>
      {/* MODAL CON EL RESULTADO DE LA PETICION */}

      <HotelResultModal resultado={resultado} onClose={cerrarModal} />

      {/* ENCABEZADO */}

      <HotelPageHeader
        title={`Registrar pago de la factura ${factura.Numero_Factura}`}
        description={`Cliente: ${factura.Cliente} — habitación #${factura.Numero_Habitacion}`}
        icon={cilMoney}
        actions={botonVolver}
      />

      {/* FACTURA YA PAGADA */}

      {saldoPendiente <= 0 ? (
        <HotelAlert color="success" title="Factura pagada" className="mb-4">
          Esta factura ya no tiene saldo pendiente.
        </HotelAlert>
      ) : (
        <CRow className="g-4 mb-4">
          {/* FORMULARIO PARA AGREGAR CADA METODO */}

          <CCol lg={8}>
            <PaymentForm
              key={lineas.length}
              metodos={metodos}
              tarjetas={tarjetas}
              saldoPendiente={restante}
              loading={guardando}
              onSubmit={agregarLinea}
            />
          </CCol>

          {/* SALDO DE LA FACTURA CONTRA LO QUE SE ESTA PAGANDO */}

          <CCol lg={4}>
            <PaymentBalance total={saldoPendiente} pagado={totalLineas} />
          </CCol>

          {/* LINEAS AGREGADAS Y CONFIRMACION */}

          <CCol xs={12}>
            <PaymentBreakdown pagos={lineas} onRemove={guardando ? undefined : quitarLinea} />

            <div className="d-flex justify-content-end mt-3">
              <HotelButton
                color="success"
                icon={cilCheckAlt}
                disabled={lineas.length === 0 || guardando}
                loading={guardando}
                onClick={confirmarPago}
              >
                Confirmar pago
              </HotelButton>
            </div>
          </CCol>
        </CRow>
      )}
    </>
  )
}

export default RegistrarPago
