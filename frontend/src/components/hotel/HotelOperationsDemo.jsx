
import React, { useState } from 'react'
import { CRow, CCol } from '@coreui/react'

import HotelCard from './HotelCard'
import HotelButton from './HotelButton'
import HotelAlert from './HotelAlert'

import {
  CheckInSearch,
  CheckInGuest,
  CheckInRoom,
  CompanionForm,
  CheckInSummary,
} from './checkin'

import {
  CheckOutSearch,
  CheckOutDetails,
  CheckOutCharges,
  CheckOutBalance,
  CheckOutSummary,
} from './checkout'

import {
  AddServiceForm,
  ServiceConsumptionTable,
  ServiceConsumptionCard,
  ServiceConsumptionSummary,
} from './consumos'

import {
  InvoicePreview,
  InvoiceActions,
} from './facturacion'

import {
  PaymentBalance,
  PaymentForm,
  PaymentBreakdown,
  PaymentReceipt,
} from './pagos'

// DATOS FICTICIOS

const hoy = new Date().toLocaleDateString('es-HN')

const reservaDemo = {
  id: 1,
  codigo: 'RES-DEMO-001',
  huesped: 'Juan Pérez',
  habitacion: '204',
  entrada: '2026-12-01',
  salida: '2026-12-03',
  estado: 1,
}

const huespedDemo = {
  nombre: 'Juan Pérez',
  dni: 'DEMO-001',
  nacionalidad: 'Hondureña',
  telefono: '9999-0000',
  correo: 'juan@example.com',
}

const habitacionDemo = {
  id: 1,
  numero: '204',
  tipo: 'Doble Deluxe',
  capacidad: 2,
  vista: 'Vista a las montañas',
  estado: 'Reservada',
  listaParaCheckIn: true,
}

const estanciaDemo = {
  id: 1,
  codigo: 'EST-DEMO-001',
  huesped: 'María Hernández',
  habitacion: '301',
  fechaEntrada: '2026-11-28',
  salidaEsperada: '2026-11-30',
  fechaSalida: null,
  noches: 2,
}

const categoriasDemo = [
  { id: 1, nombre: 'Restaurante' },
  { id: 2, nombre: 'Lavandería' },
  { id: 3, nombre: 'Spa' },
]

const serviciosDemo = [
  {
    id: 1,
    nombre: 'Desayuno buffet',
    categoriaId: 1,
    precio: 450,
  },
  {
    id: 2,
    nombre: 'Lavado de ropa',
    categoriaId: 2,
    precio: 80,
  },
  {
    id: 3,
    nombre: 'Masaje relajante',
    categoriaId: 3,
    precio: 1800,
  },
]

const metodosDemo = [
  {
    id: 1,
    nombre: 'Efectivo',
    tipo: 'EFECTIVO',
  },
  {
    id: 2,
    nombre: 'Tarjeta',
    tipo: 'TARJETA',
    requiereReferencia: true,
  },
  {
    id: 3,
    nombre: 'Transferencia',
    tipo: 'TRANSFERENCIA',
    requiereReferencia: true,
  },
]

const detallesDemo = [
  {
    id: 1,
    descripcion: 'Alojamiento',
    cantidad: 2,
    precioUnitario: 4200,
    descuentos: 0,
    isv: 1260,
    turismo: 336,
    total: 9996,
  },
  {
    id: 2,
    descripcion: 'Desayuno buffet',
    cantidad: 2,
    precioUnitario: 450,
    descuentos: 0,
    isv: 135,
    turismo: 0,
    total: 1035,
  },
]

const totalesDemo = {
  subtotal: 9300,
  descuentos: 0,
  exento: 0,
  gravado: 9300,
  isv: 1395,
  turismo: 336,
  total: 11031,
}

// DEMOSTRACIÓN DE CHECK-IN

const CheckInDemo = () => {
  const [reserva, setReserva] = useState(null)
  const [verificado, setVerificado] = useState(false)
  const [confirmada, setConfirmada] = useState(false)
  const [acompanantes, setAcompanantes] = useState([])
  const [finalizado, setFinalizado] = useState(false)

  return (
    <section className="mb-5">
      <h3>Componentes de Check-in</h3>

      {finalizado && (
        <HotelAlert color="success">
          Check-in de prueba realizado correctamente.
        </HotelAlert>
      )}

      <CheckInSearch
        reservaciones={finalizado ? [] : [reservaDemo]}
        onSelect={setReserva}
      />

      {reserva && !finalizado && (
        <>
          <CRow className="g-3 my-3">
            <CCol lg={6}>
              <CheckInGuest
                huesped={huespedDemo}
                verificado={verificado}
                onVerify={setVerificado}
              />
            </CCol>

            <CCol lg={6}>
              <CheckInRoom
                habitacion={habitacionDemo}
                confirmada={confirmada}
                onConfirm={setConfirmada}
              />
            </CCol>
          </CRow>

          <CompanionForm
            acompanantes={acompanantes}
            maximo={habitacionDemo.capacidad - 1}
            onChange={setAcompanantes}
          />

          <div className="mt-3">
            <CheckInSummary
              reservacion={reserva}
              habitacion={habitacionDemo}
              acompanantes={acompanantes}
              huespedVerificado={verificado}
              habitacionConfirmada={confirmada}
              onConfirm={() => setFinalizado(true)}
            />
          </div>
        </>
      )}
    </section>
  )
}

// DEMOSTRACIÓN DE CHECK-OUT

const CheckOutDemo = () => {
  const [estancia, setEstancia] = useState(null)
  const [liquidado, setLiquidado] = useState(false)
  const [verificaciones, setVerificaciones] = useState({})
  const [finalizado, setFinalizado] = useState(false)

  return (
    <section className="mb-5">
      <h3>Componentes de Check-out</h3>

      {finalizado && (
        <HotelAlert color="success">
          Estancia de demostración finalizada.
        </HotelAlert>
      )}

      <CheckOutSearch
        estancias={finalizado ? [] : [estanciaDemo]}
        onSelect={setEstancia}
      />

      {estancia && !finalizado && (
        <div className="mt-3">
          <CheckOutDetails estancia={estancia} />

          <div className="mt-3">
            <CheckOutCharges
              cargos={[
                {
                  id: 1,
                  concepto: 'Alojamiento',
                  cantidad: 2,
                  precioUnitario: 4200,
                  total: 8400,
                },
                {
                  id: 2,
                  concepto: 'Desayunos',
                  cantidad: 2,
                  precioUnitario: 450,
                  total: 900,
                },
              ]}
            />
          </div>

          <div className="my-3">
            <CheckOutBalance
              subtotal={9300}
              isv={1395}
              turismo={336}
              pagos={liquidado ? 11031 : 0}
            />
          </div>

          <HotelButton
            className="mb-3"
            disabled={liquidado}
            onClick={() => setLiquidado(true)}
          >
            Simular pago y emisión de factura
          </HotelButton>

          <CheckOutSummary
            estancia={estancia}
            saldo={liquidado ? 0 : 11031}
            facturaEmitida={liquidado}
            verificaciones={verificaciones}
            onChange={setVerificaciones}
            onConfirm={() => setFinalizado(true)}
          />
        </div>
      )}
    </section>
  )
}

// DEMOSTRACIÓN DE CONSUMOS

const ConsumosDemo = () => {
  const [consumos, setConsumos] = useState([
    {
      id: 1,
      nombre: 'Desayuno buffet',
      cantidad: 2,
      precioUnitario: 450,
      total: 900,
      fecha: hoy,
      estado: 1,
    },
  ])

  const [seleccionadoId, setSeleccionadoId] = useState(null)

  const seleccionado = consumos.find(
    (item) => item.id === seleccionadoId,
  )

  const agregar = (datos) => {
    setConsumos((prev) => [
      ...prev,
      {
        ...datos,
        id: Math.max(0, ...prev.map((item) => item.id)) + 1,
        fecha: hoy,
      },
    ])
  }

  const eliminar = (consumo) => {
    if (
      Number(consumo.estado) === 1 &&
      window.confirm('¿Quitar este consumo de prueba?')
    ) {
      setConsumos((prev) =>
        prev.filter((item) => item.id !== consumo.id),
      )
    }
  }

  return (
    <section className="mb-5">
      <h3>Componentes de servicios y consumos</h3>

      <AddServiceForm
        estancia={estanciaDemo}
        categorias={categoriasDemo}
        servicios={serviciosDemo}
        onSubmit={agregar}
      />

      <div className="my-3">
        <HotelCard title="Consumos registrados">
          <ServiceConsumptionTable
            consumos={consumos}
            onView={(item) => setSeleccionadoId(item.id)}
            onDelete={eliminar}
          />
        </HotelCard>
      </div>

      {seleccionado && (
        <div className="mb-3">
          <ServiceConsumptionCard
            consumo={seleccionado}
            onDelete={eliminar}
          />
        </div>
      )}

      <ServiceConsumptionSummary consumos={consumos} />
    </section>
  )
}

// DEMOSTRACIÓN DE FACTURACIÓN

const FacturacionDemo = () => {
  const [mostrar, setMostrar] = useState(true)
  const [mensaje, setMensaje] = useState('')

  const factura = {
    numero: 'FACT-DEMO-001',
    fecha: hoy,
    cai: 'DEMO-SIN-VALIDEZ',
    rangoInicial: 'No autorizado',
    rangoFinal: 'No autorizado',
    fechaLimite: 'No aplica',
  }

  return (
    <section className="mb-5">
      <h3>Componentes de facturación</h3>

      <InvoiceActions
        factura={factura}
        onView={() => setMostrar(!mostrar)}
        onPrint={() =>
          setMensaje('Impresión: acción de demostración.')
        }
        onDownload={() =>
          setMensaje('PDF: función pendiente de integración.')
        }
      />

      {mensaje && (
        <div className="mt-3">
          <HotelAlert color="info">{mensaje}</HotelAlert>
        </div>
      )}

      {mostrar && (
        <div className="mt-3">
          <InvoicePreview
            empresa={{
              nombre: 'Gran Hotel El Toro',
              direccion: 'Tegucigalpa, Honduras',
            }}
            factura={factura}
            cliente={{
              nombre: 'Juan Pérez',
              documento: 'DEMO-001',
              habitacion: '204',
              reservacion: 'RES-DEMO-001',
            }}
            detalles={detallesDemo}
            totales={totalesDemo}
            borrador
          />
        </div>
      )}
    </section>
  )
}

// DEMOSTRACIÓN DE PAGOS

const PagosDemo = () => {
  const [pagos, setPagos] = useState([])
  const [confirmado, setConfirmado] = useState(false)

  const total = totalesDemo.total

  const pagado = Math.round(
    pagos.reduce(
      (suma, item) => suma + Number(item.monto),
      0,
    ) * 100,
  ) / 100

  const saldo = Math.round((total - pagado) * 100) / 100

  const agregarPago = (datos) => {
    setPagos((prev) => [
      ...prev,
      {
        ...datos,
        id: Math.max(0, ...prev.map((item) => item.id)) + 1,
      },
    ])
  }

  const ultimoPago = pagos[pagos.length - 1]

  return (
    <section className="mb-5">
      <h3>Componentes de pagos</h3>

      <CRow className="g-3">
        <CCol lg={7}>
          {!confirmado && (
            <PaymentForm
              metodos={metodosDemo}
              saldoPendiente={saldo}
              onSubmit={agregarPago}
            />
          )}
        </CCol>

        <CCol lg={5}>
          <PaymentBalance
            total={total}
            pagado={pagado}
            montoAplicado={ultimoPago?.monto || 0}
            montoRecibido={ultimoPago?.recibido || 0}
            efectivo={ultimoPago?.recibido != null}
          />
        </CCol>
      </CRow>

      <div className="mt-3">
        <PaymentBreakdown
          pagos={pagos}
          onRemove={
            confirmado
              ? undefined
              : (item) =>
                  setPagos((prev) =>
                    prev.filter((pago) => pago.id !== item.id),
                  )
          }
        />
      </div>

      <HotelButton
        className="mt-3"
        disabled={saldo !== 0 || confirmado}
        onClick={() => {
          setPagos((prev) =>
            prev.map((item) => ({
              ...item,
              confirmado: true,
            })),
          )
          setConfirmado(true)
        }}
      >
        Confirmar pago de prueba
      </HotelButton>

      {confirmado && (
        <div className="mt-3">
          <PaymentReceipt
            comprobante={{
              numero: 'PAG-DEMO-001',
              factura: 'FACT-DEMO-001',
              huesped: 'Juan Pérez',
              fecha: hoy,
            }}
            pagos={pagos}
            borrador
          />
        </div>
      )}
    </section>
  )
}

// CATÁLOGO DE OPERACIONES

const HotelOperationsDemo = () => {
  return (
    <>
      <HotelAlert color="info">
        Demostraciones independientes con datos ficticios.
        No se modifica la base de datos.
      </HotelAlert>

      <CheckInDemo />

      <hr className="my-5" />

      <CheckOutDemo />

      <hr className="my-5" />

      <ConsumosDemo />

      <hr className="my-5" />

      <FacturacionDemo />

      <hr className="my-5" />

      <PagosDemo />
    </>
  )
}

export default HotelOperationsDemo
