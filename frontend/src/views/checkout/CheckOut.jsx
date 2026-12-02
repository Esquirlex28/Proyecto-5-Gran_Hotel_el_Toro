import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CRow, CCol } from '@coreui/react'

import { cilAccountLogout, cilDescription } from '@coreui/icons'

import {
  HotelPageHeader,
  HotelCard,
  HotelInput,
  HotelCheckbox,
  HotelButton,
  HotelAlert,
  HotelLoader,
  HotelResultModal,
} from '../../components/hotel'
import {
  CheckOutSearch,
  CheckOutDetails,
  CheckOutCharges,
  CheckOutBalance,
} from '../../components/hotel/checkout'

import {
  getEstanciasActivas,
  getReservaciones,
  getEstadoCuenta,
  postFactura,
} from '../../service/api'

const formatearFecha = (fecha) => String(fecha).slice(0, 10).split('-').reverse().join('/')

const CheckOut = () => {
  const navigate = useNavigate()

  const [estancias, setEstancias] = useState([])
  const [reservaciones, setReservaciones] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  // ESTANCIA ELEGIDA Y SU ESTADO DE CUENTA
  const [seleccion, setSeleccion] = useState(null)
  const [descuento, setDescuento] = useState(0)
  const [liquidacion, setLiquidacion] = useState(null)
  const [cargandoCuenta, setCargandoCuenta] = useState(false)

  // DATOS DE LA FACTURA Y VERIFICACIONES
  const [rtn, setRtn] = useState('')
  const [llaveDevuelta, setLlaveDevuelta] = useState(false)
  const [consumosRevisados, setConsumosRevisados] = useState(false)
  const [emitiendo, setEmitiendo] = useState(false)

  // RESULTADO: null = sin mostrar, { ok, mensaje, idFactura } = mostrar modal
  const [resultado, setResultado] = useState(null)

  // OBTENER ESTANCIAS ACTIVAS Y RESERVACIONES

  useEffect(() => {
    Promise.all([getEstanciasActivas(), getReservaciones()])
      .then(([resEstancias, resReservaciones]) => {
        const fallida = [resEstancias, resReservaciones].find((res) => !res.ok)
        if (fallida) {
          setError(fallida.mensaje)
          return
        }
        setEstancias(resEstancias.datos)
        setReservaciones(resReservaciones.datos)
      })
      .catch(() => setError('No fue posible conectar con el servidor.'))
      .finally(() => setCargando(false))
  }, [])

  // ESTADO DE CUENTA CON EL DESCUENTO DE FIDELIDAD

  const cargarCuenta = (idEstancia, valorDescuento) => {
    const porcentaje = Number(valorDescuento)
    if (!(porcentaje >= 0 && porcentaje <= 100)) return

    setCargandoCuenta(true)

    getEstadoCuenta(idEstancia, porcentaje)
      .then((res) => {
        if (!res.ok) {
          setResultado({ ok: false, mensaje: res.mensaje })
          return
        }
        setLiquidacion(res.datos)
      })
      .catch(() => setResultado({ ok: false, mensaje: 'No fue posible conectar con el servidor.' }))
      .finally(() => setCargandoCuenta(false))
  }

  const elegirEstancia = (item) => {
    setSeleccion(item.fila)
    setLiquidacion(null)
    setDescuento(0)
    setRtn('')
    setLlaveDevuelta(false)
    setConsumosRevisados(false)
    cargarCuenta(item.fila.ID_Estancia, 0)
  }

  const cambiarDescuento = (e) => {
    setDescuento(e.target.value)
    cargarCuenta(seleccion.ID_Estancia, e.target.value)
  }

  // EMITIR FACTURA SAR

  const emitirFactura = () => {
    setEmitiendo(true)

    postFactura({
      ID_Estancia: seleccion.ID_Estancia,
      RTN: rtn.trim(),
      Porcentaje_Descuento: Number(descuento),
    })
      .then((res) => {
        setResultado({
          ok: Boolean(res.ok),
          mensaje: res.ok
            ? `${res.mensaje}. Factura N° ${res.datos.numero_factura}. Ahora registre el pago.`
            : res.mensaje || 'No fue posible emitir la factura.',
          idFactura: res.datos?.id_factura,
        })
      })
      .catch(() => setResultado({ ok: false, mensaje: 'No fue posible conectar con el servidor.' }))
      .finally(() => setEmitiendo(false))
  }

  // CERRAR EL MODAL: si se emitio la factura se pasa a registrar el pago

  const cerrarModal = () => {
    const idFactura = resultado?.ok ? resultado.idFactura : null

    setResultado(null)

    if (idFactura) {
      navigate(`/panel/pagos/registrar/${idFactura}`)
    }
  }

  // DATOS CON EL FORMATO QUE USAN LOS COMPONENTES DE CHECK-OUT

  const listaEstancias = estancias.map((e) => ({
    id: e.ID_Estancia,
    codigo: e.Codigo_Reservacion,
    huesped: e.Cliente,
    habitacion: e.Numero_Habitacion,
    fechaSalida: e.Fecha_Salida,
    fila: e,
  }))

  const reservacion =
    seleccion &&
    reservaciones.find(
      (r) =>
        r.ID_Reservacion === seleccion.ID_Reservacion &&
        r.ID_Habitacion === seleccion.ID_Habitacion,
    )

  const lineas = liquidacion?.lineasDetalle ?? []
  const resumen = liquidacion?.resumen
  const turismo = lineas.find((l) => l.Tipo_Concepto === 'TURISMO')?.Monto_Impuesto ?? 0
  const noches = lineas.find((l) => l.Tipo_Concepto === 'ALOJAMIENTO')?.Cantidad

  return (
    <>
      {/* ENCABEZADO PRINCIPAL */}

      <HotelPageHeader
        title="Check-out y liquidación de cuenta"
        description="Consolide noches y consumos, aplique el descuento de fidelidad y emita la factura SAR."
        icon={cilAccountLogout}
      />

      {/* MENSAJE DE ERROR */}

      {error && (
        <HotelAlert color="danger" title="Error de conexión" className="mb-4">
          {error}
        </HotelAlert>
      )}

      {/* INDICADOR DE CARGA */}

      {cargando ? (
        <HotelLoader message="Cargando estancias activas..." />
      ) : (
        !error && (
          <CRow className="g-4 mb-4">
            {/* BUSCAR ESTANCIA */}

            <CCol lg={4}>
              <CheckOutSearch estancias={listaEstancias} onSelect={elegirEstancia} />
            </CCol>

            {/* LIQUIDACION DE LA ESTANCIA */}

            <CCol lg={8}>
              {!seleccion ? (
                <HotelAlert color="info">
                  Seleccione una estancia activa para liquidar la cuenta.
                </HotelAlert>
              ) : (
                <div className="d-grid gap-4">
                  <CheckOutDetails
                    estancia={{
                      codigo: seleccion.Codigo_Reservacion,
                      huesped: `${seleccion.Cliente} (${seleccion.Documento})`,
                      habitacion: `${seleccion.Numero_Habitacion} · ${seleccion.Nombre_Tipo}`,
                      fechaEntrada: formatearFecha(seleccion.Fecha_Entrada),
                      salidaEsperada:
                        reservacion && formatearFecha(reservacion.Fecha_Salida_Esperada),
                      noches,
                      fechaSalida: seleccion.Fecha_Salida,
                    }}
                  />

                  {/* DESCUENTO DE FIDELIDAD */}

                  <HotelCard title="Descuento de fidelidad">
                    <HotelInput
                      type="number"
                      label="Descuento sobre el alojamiento (%)"
                      min={0}
                      max={100}
                      step={1}
                      value={descuento}
                      onChange={cambiarDescuento}
                    />
                  </HotelCard>

                  {cargandoCuenta && !liquidacion ? (
                    <HotelLoader message="Calculando estado de cuenta..." />
                  ) : (
                    resumen && (
                      <>
                        <CheckOutCharges
                          cargos={lineas.map((l, index) => ({
                            id: index,
                            concepto: l.Descripcion,
                            cantidad: l.Cantidad,
                            precioUnitario: l.Precio_Unitario,
                            total: l.Total,
                          }))}
                        />

                        <CheckOutBalance
                          subtotal={resumen.Subtotal}
                          descuentos={resumen.Descuentos}
                          isv={resumen.Total_Impuestos - turismo}
                          turismo={turismo}
                          anticipo={resumen.Monto_Anticipo}
                        />

                        {/* EMITIR FACTURA SAR Y CERRAR LA ESTANCIA */}

                        <HotelCard
                          title="Emitir factura SAR"
                          subtitle="Al emitir la factura se registra el check-out y la habitación pasa a Sucia."
                        >
                          <HotelInput
                            label="RTN del huésped (opcional)"
                            placeholder="08011990123456"
                            maxLength={15}
                            value={rtn}
                            onChange={(e) => setRtn(e.target.value)}
                          />

                          <div className="mt-3">
                            <HotelCheckbox
                              label="Llave o tarjeta devuelta"
                              checked={llaveDevuelta}
                              onChange={(e) => setLlaveDevuelta(e.target.checked)}
                            />

                            <HotelCheckbox
                              label="Consumos y minibar revisados"
                              checked={consumosRevisados}
                              onChange={(e) => setConsumosRevisados(e.target.checked)}
                            />
                          </div>

                          <HotelButton
                            type="button"
                            className="w-100 mt-3"
                            icon={cilDescription}
                            loading={emitiendo}
                            disabled={!llaveDevuelta || !consumosRevisados || emitiendo}
                            onClick={emitirFactura}
                          >
                            Emitir factura y finalizar estancia
                          </HotelButton>
                        </HotelCard>
                      </>
                    )
                  )}
                </div>
              )}
            </CCol>
          </CRow>
        )
      )}

      {/* RESULTADO */}

      <HotelResultModal resultado={resultado} onClose={cerrarModal} />
    </>
  )
}

export default CheckOut
