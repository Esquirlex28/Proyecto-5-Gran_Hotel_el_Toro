
import React from 'react'
import { CRow, CCol } from '@coreui/react'

import HotelModal from '../HotelModal'
import HotelButton from '../HotelButton'
import ReservationStatus from './ReservationStatus'

const ReservationDetails = ({
  visible = false,
  reservacion,
  onClose,
  onEdit,
  onCancel,
}) => {
  if (!reservacion) return null

  const noches = Math.max(
    0,
    Math.round(
      (
        Date.parse(reservacion.salida) -
        Date.parse(reservacion.entrada)
      ) / 86400000,
    ) || 0,
  )

  const moneda = (valor) =>
    Number(valor || 0).toLocaleString('es-HN', {
      style: 'currency',
      currency: 'HNL',
    })

  return (
    <HotelModal
      visible={visible}
      onClose={onClose}
      title="Detalles de reservación"
      subtitle={reservacion.codigo}
      size="lg"
      footer={
        <div className="d-flex flex-wrap gap-2">

          <HotelButton
            color="secondary"
            variant="outline"
            onClick={onClose}
          >
            Cerrar
          </HotelButton>

          {onEdit &&
            Number(reservacion.estado) === 1 && (
              <HotelButton
                onClick={() =>
                  onEdit(reservacion)
                }
              >
                Modificar
              </HotelButton>
            )}

          {onCancel &&
            Number(reservacion.estado) === 1 && (
              <HotelButton
                color="danger"
                variant="outline"
                onClick={() =>
                  onCancel(reservacion)
                }
              >
                Cancelar reservación
              </HotelButton>
            )}

        </div>
      }
    >

      <div className="mb-4">
        <ReservationStatus
          estado={reservacion.estado}
        />
      </div>

      <CRow className="g-3">

        <CCol md={6}>
          <small className="text-body-secondary">
            Huésped
          </small>
          <p className="fw-semibold">
            {reservacion.huesped}
          </p>
        </CCol>

        <CCol md={6}>
          <small className="text-body-secondary">
            Habitación
          </small>
          <p className="fw-semibold">
            {reservacion.habitacion}
          </p>
        </CCol>

        <CCol md={6}>
          <small className="text-body-secondary">
            Fecha de entrada
          </small>
          <p>{reservacion.entrada}</p>
        </CCol>

        <CCol md={6}>
          <small className="text-body-secondary">
            Fecha de salida
          </small>
          <p>{reservacion.salida}</p>
        </CCol>

        <CCol md={6}>
          <small className="text-body-secondary">
            Cantidad de noches
          </small>
          <p>{noches}</p>
        </CCol>

        <CCol md={6}>
          <small className="text-body-secondary">
            Cantidad de huéspedes
          </small>
          <p>{reservacion.huespedes ?? 'No indicado'}</p>
        </CCol>

        <CCol md={6}>
          <small className="text-body-secondary">
            Precio por noche
          </small>
          <p>
            {moneda(reservacion.precioNoche)}
          </p>
        </CCol>

        <CCol md={6}>
          <small className="text-body-secondary">
            Anticipo
          </small>
          <p>
            {moneda(reservacion.anticipo)}
          </p>
        </CCol>

        <CCol xs={12}>
          <small className="text-body-secondary">
            Observaciones
          </small>
          <p>
            {reservacion.observaciones ||
              'Sin observaciones'}
          </p>
        </CCol>

      </CRow>

      <div className="bg-body-tertiary rounded p-3">

        <div className="d-flex justify-content-between">
          <span>Alojamiento estimado</span>
          <strong>
            {moneda(
              noches * Number(
                reservacion.precioNoche || 0,
              ),
            )}
          </strong>
        </div>

        <div className="d-flex justify-content-between mt-2">
          <span>Anticipo</span>
          <strong>
            {moneda(reservacion.anticipo)}
          </strong>
        </div>

        <hr />

        <div className="d-flex justify-content-between">
          <strong>Saldo estimado de alojamiento</strong>
          <strong>
            {moneda(
              Math.max(
                0,
                noches *
                  Number(
                    reservacion.precioNoche || 0,
                  ) -
                  Number(
                    reservacion.anticipo || 0,
                  ),
              ),
            )}
          </strong>
        </div>

        <small className="text-body-secondary">
          No incluye impuestos ni servicios adicionales.
        </small>

      </div>

    </HotelModal>
  )
}

export default ReservationDetails
