import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { CRow, CCol } from '@coreui/react'

import { cilArrowLeft, cilTrash, cilDescription, cilMoney } from '@coreui/icons'

import { getFactura, deleteFactura } from '../../service/api'

import {
  HotelButton,
  HotelConfirm,
  HotelResultModal,
  HotelAlert,
  HotelPageHeader,
  HotelLoader,
} from '../../components/hotel'

import { InvoicePreview } from '../../components/hotel/facturacion'
import { PaymentBalance, PaymentBreakdown } from '../../components/hotel/pagos'

const formatearFecha = (fecha) => (fecha ? String(fecha).split('T')[0] : '—')

const DetalleFactura = () => {
  const { id } = useParams()
  const navigate = useNavigate()

  const [factura, setFactura] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  const [modalEliminar, setModalEliminar] = useState(false)
  const [eliminando, setEliminando] = useState(false)
  const [resultado, setResultado] = useState(null)

  // OBTENER LA FACTURA CON SUS DETALLES Y PAGOS

  useEffect(() => {
    getFactura(id)
      .then((res) => {
        if (!res.ok) {
          setError(res.mensaje)
          return
        }
        setFactura(res.datos)
      })
      .catch(() => setError('No fue posible conectar con el servidor.'))
      .finally(() => setCargando(false))
  }, [id])

  const eliminarFactura = () => {
    setEliminando(true)

    deleteFactura(id)
      .then((res) => {
        setResultado({
          ok: Boolean(res.ok),
          mensaje: res.mensaje || (res.ok ? 'Factura eliminada.' : 'No fue posible eliminar.'),
        })
      })
      .catch(() => setResultado({ ok: false, mensaje: 'No fue posible conectar con el servidor.' }))
      .finally(() => {
        setEliminando(false)
        setModalEliminar(false)
      })
  }

  const cerrarResultado = () => {
    const exito = resultado?.ok

    setResultado(null)

    if (exito) {
      navigate('/panel/facturas')
    }
  }

  const botonVolver = (
    <HotelButton
      color="secondary"
      variant="outline"
      icon={cilArrowLeft}
      onClick={() => navigate('/panel/facturas')}
    >
      Volver
    </HotelButton>
  )

  // INDICADOR DE CARGA

  if (cargando) {
    return <HotelLoader message="Cargando factura..." />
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

  if (!factura) return null

  // DATOS PARA LOS COMPONENTES DE FACTURACION

  const numeroCompleto = (n) => `${factura.Prefijo}${String(n).padStart(8, '0')}`

  const datosFactura = {
    numero: factura.Numero_Factura,
    fecha: formatearFecha(factura.Fecha_Emision),
    cai: factura.CAI,
    rangoInicial: numeroCompleto(factura.Rango_Inicial),
    rangoFinal: numeroCompleto(factura.Rango_Final),
    fechaLimite: formatearFecha(factura.Fecha_Limite_Emision),
  }

  const cliente = {
    nombre: factura.Cliente,
    rtn: factura.RTN || 'Consumidor final',
    documento: factura.Documento,
    habitacion: `#${factura.Numero_Habitacion}`,
  }

  const detalles = factura.detalles.map((d) => ({
    id: d.ID_Detalle_Factura,
    descripcion: d.Descripcion,
    cantidad: d.Cantidad,
    precioUnitario: d.Precio_Unitario,
    descuentos: d.Descuentos,
    impuesto: d.Monto_Impuesto,
    porcentaje: d.Porcentaje_Impuesto,
    total: d.Total,
  }))

  const totales = {
    subtotal: factura.Subtotal,
    descuentos: factura.Descuentos,
    exento: factura.Importe_Exento,
    gravado: factura.Importe_Gravado,
    isv: factura.detalles
      .filter((d) => d.Tipo_Concepto !== 'TURISMO')
      .reduce((suma, d) => suma + Number(d.Monto_Impuesto), 0),
    turismo: factura.detalles
      .filter((d) => d.Tipo_Concepto === 'TURISMO')
      .reduce((suma, d) => suma + Number(d.Monto_Impuesto), 0),
    total: factura.Total,
  }

  const pagos = factura.pagos.map((p) => ({
    id: p.ID_Detalle_Pago,
    metodo: p.Nombre_Metodo,
    referencia: p.Numero_Referencia || p.Codigo_Autorizacion,
    monto: p.Monto_Pagado,
    recibido: p.Monto_Recibido,
    cambio: p.Cambio_Devuelto,
  }))

  const totalPagado =
    pagos.reduce((suma, p) => suma + Number(p.monto), 0) + Number(factura.Monto_Anticipo)

  return (
    <>
      {/* ENCABEZADO Y ACCIONES */}

      <HotelPageHeader
        title={`Factura ${factura.Numero_Factura}`}
        description={`Emitida el ${datosFactura.fecha}`}
        icon={cilDescription}
        actions={
          <div className="d-flex flex-wrap gap-2">
            {botonVolver}

            {Math.round(totalPagado * 100) < Math.round(Number(factura.Total) * 100) && (
              <HotelButton
                color="success"
                icon={cilMoney}
                onClick={() => navigate(`/panel/pagos/registrar/${id}`)}
              >
                Registrar pago
              </HotelButton>
            )}

            <HotelButton
              color="danger"
              variant="outline"
              icon={cilTrash}
              onClick={() => setModalEliminar(true)}
            >
              Eliminar
            </HotelButton>
          </div>
        }
      />

      <CRow className="g-4 mb-4">
        {/* FACTURA CON EL FORMATO SAR */}

        <CCol lg={8}>
          <InvoicePreview
            factura={datosFactura}
            cliente={cliente}
            detalles={detalles}
            totales={totales}
            borrador={false}
          />
        </CCol>

        {/* BALANCE DEL PAGO */}

        <CCol lg={4}>
          <PaymentBalance total={factura.Total} pagado={totalPagado} />
        </CCol>
      </CRow>

      <div className="mb-4">
        <PaymentBreakdown pagos={pagos} />
      </div>

      {/* VENTANA DE CONFIRMACION */}

      <HotelConfirm
        visible={modalEliminar}
        onClose={() => setModalEliminar(false)}
        onConfirm={eliminarFactura}
        loading={eliminando}
        title="Eliminar factura"
        message={`¿Seguro que deseas eliminar la factura ${factura.Numero_Factura}?`}
        confirmText="Eliminar"
        cancelText="Cancelar"
        color="danger"
        icon={cilTrash}
        confirmIcon={cilTrash}
      >
        Solo se puede eliminar una factura que todavía no tiene pagos.
      </HotelConfirm>

      {/* MODAL CON EL RESULTADO DEL DELETE */}

      <HotelResultModal resultado={resultado} onClose={cerrarResultado} />
    </>
  )
}

export default DetalleFactura
