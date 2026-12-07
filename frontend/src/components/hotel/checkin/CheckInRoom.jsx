import React from 'react'
import HotelCard from '../HotelCard'
import HotelBadge from '../HotelBadge'
import HotelCheckbox from '../HotelCheckbox'
import HotelAlert from '../HotelAlert'
import HotelButton from '../HotelButton'

const CheckInRoom = ({
  habitacion,
  confirmada = false,
  onConfirm,
  liberando = false,
  onLiberar,
}) => {
  if (!habitacion) {
    return (
      <HotelAlert color="info">
        No hay una habitación asignada.
      </HotelAlert>
    )
  }

  const lista = habitacion.listaParaCheckIn === true

  return (
    <HotelCard
      title={`Habitación ${habitacion.numero}`}
      subtitle={habitacion.tipo}
    >
      <HotelBadge color={lista ? 'success' : 'danger'}>
        {habitacion.estado}
      </HotelBadge>

      <p className="mt-3">
        Capacidad: {habitacion.capacidad} personas
      </p>

      <p>
        Vista: {habitacion.vista || 'No indicada'}
      </p>

      {!lista && habitacion.conHuesped && (
        <HotelAlert color="warning">
          La habitación tiene un huésped hospedado. Haga el
          check-out antes de usarla.
        </HotelAlert>
      )}

      {/* NO ESTA LISTA Y NO HAY NADIE HOSPEDADO: se habilita aqui mismo */}

      {!lista && !habitacion.conHuesped && (
        <HotelAlert color="warning">
          <p>
            La habitación está en estado {habitacion.estado}. Habilítela
            para poder hacer el check-in.
          </p>

          <HotelButton
            type="button"
            size="sm"
            color="warning"
            loading={liberando}
            disabled={liberando}
            onClick={onLiberar}
          >
            Habilitar habitación
          </HotelButton>
        </HotelAlert>
      )}

      <HotelCheckbox
        label="Confirmar habitación asignada"
        checked={lista && confirmada}
        disabled={!lista}
        onChange={(e) => onConfirm?.(e.target.checked)}
      />
    </HotelCard>
  )
}

export default CheckInRoom