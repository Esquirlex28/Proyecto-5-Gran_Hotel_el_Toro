import React from 'react'
import CIcon from '@coreui/icons-react'
import {
  cilBed,
  cilCalendar,
  cilPeople,
  cilCreditCard,
  cilCheckCircle,
} from '@coreui/icons'

const moneda = (valor) =>
  new Intl.NumberFormat('es-HN', {
    style: 'currency',
    currency: 'HNL',
  }).format(valor)

const BookingReview = ({
  habitaciones = [],
  servicios = [],
  huesped = {},
  facturacion = {},
  llegada,
  salida,
  noches = 0,
  cantidadHuespedes = 1,
  metodoPago = '',
  referenciaPago = '',
  modalidad = 'completo',
  total = 0,
  importePagar = total,
  saldoPendiente = 0,
}) => {
  return (
    <div className="checkout-booking-review">

      <h3 className="checkout-section-title">
        <CIcon icon={cilCheckCircle} className="me-2" />
        Revisa tu reservación
      </h3>

      <div className="booking-review-stay">

        <span>
          <CIcon icon={cilCalendar} className="me-2" />
          {llegada} — {salida}
        </span>

        <span>
          <CIcon icon={cilPeople} className="me-2" />
          {noches} {noches === 1 ? 'noche' : 'noches'}
          {' · '}
          {cantidadHuespedes} huéspedes
        </span>

      </div>

      <div className="booking-review-section">

        <h4>
          <CIcon icon={cilBed} />
          Habitaciones
        </h4>

        {habitaciones.length === 0 && (
          <p className="text-body-secondary">
            No hay habitaciones seleccionadas.
          </p>
        )}

        {habitaciones.map((habitacion) => (
          <div
            key={habitacion.id}
            className="booking-review-row"
          >
            <span>
              {habitacion.cantidad ?? 1} × {habitacion.nombre}

              {habitacion.numero &&
                ` · Hab. ${habitacion.numero}`}
            </span>
          </div>
        ))}

      </div>

      <div className="booking-review-section">

        <h4>Servicios adicionales</h4>

        {servicios.length === 0 && (
          <p className="text-body-secondary">
            Sin servicios adicionales.
          </p>
        )}

        {servicios.map((servicio) => (
          <div
            key={servicio.id}
            className="booking-review-row"
          >
            <span>
              {servicio.cantidad ?? 1} × {servicio.nombre}
            </span>
          </div>
        ))}

      </div>

      <div className="booking-confirmation-details">

        <h4>
          <CIcon icon={cilCreditCard} className="me-2" />
          Información de la reservación
        </h4>

        <div className="booking-review-row">
          <span>Cliente</span>
          <strong>
            {huesped.nombre} {huesped.apellido}
          </strong>
        </div>

        <div className="booking-review-row">
          <span>Método de pago</span>
          <strong>
            {metodoPago || 'Sin seleccionar'}
          </strong>
        </div>

        {referenciaPago && (
          <div className="booking-review-row">
            <span>Referencia</span>
            <strong>{referenciaPago}</strong>
          </div>
        )}

        <div className="booking-review-row">
          <span>Modalidad</span>
          <strong>
            {modalidad === 'anticipo'
              ? 'Anticipo'
              : 'Pago completo'}
          </strong>
        </div>

        <div className="booking-review-row">
          <span>Factura</span>
          <strong>
            {facturacion.requiereFactura
              ? facturacion.razonSocial || 'Sin completar'
              : 'Consumidor final'}
          </strong>
        </div>

        {facturacion.requiereFactura &&
          facturacion.rtn && (
            <div className="booking-review-row">
              <span>RTN</span>
              <strong>{facturacion.rtn}</strong>
            </div>
          )}

        <hr />

        <div className="booking-review-row">
          <span>Total de la estancia</span>
          <strong>{moneda(total)}</strong>
        </div>

        <div className="booking-review-row">
          <span>Saldo pendiente</span>
          <strong>{moneda(saldoPendiente)}</strong>
        </div>

        <div className="booking-review-pay-now">
          <span>Pago ahora</span>
          <strong>{moneda(importePagar)}</strong>
        </div>

      </div>

    </div>
  )
}

export default BookingReview