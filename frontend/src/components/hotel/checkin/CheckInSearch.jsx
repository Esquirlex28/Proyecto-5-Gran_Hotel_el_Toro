import React, { useState } from 'react'
import HotelCard from '../HotelCard'
import HotelInput from '../HotelInput'
import HotelButton from '../HotelButton'
import HotelEmpty from '../HotelEmpty'

const CheckInSearch = ({
  reservaciones = [],
  onSelect,
}) => {
  const [busqueda, setBusqueda] = useState('')

  const resultados = reservaciones.filter((reserva) =>
    Number(reserva.estado) === 1 &&
    `${reserva.codigo} ${reserva.huesped} ${reserva.habitacion}`
      .toLowerCase()
      .includes(busqueda.trim().toLowerCase()),
  )

  return (
    <HotelCard title="Buscar reservación">
      <HotelInput
        label="Código, huésped o habitación"
        value={busqueda}
        onChange={(e) => setBusqueda(e.target.value)}
        placeholder="RES-0001"
      />

      <div className="mt-3">
        {resultados.map((reserva) => (
          <div
            key={reserva.id}
            className="border rounded p-3 mb-2 d-flex flex-wrap justify-content-between align-items-center gap-2"
          >
            <div>
              <strong>{reserva.codigo}</strong>
              <div>{reserva.huesped}</div>
              <small>Habitación {reserva.habitacion}</small>
            </div>

            <HotelButton
              type="button"
              size="sm"
              onClick={() => onSelect?.(reserva)}
            >
              Seleccionar
            </HotelButton>
          </div>
        ))}

        {!resultados.length && (
          <HotelEmpty
            title="Sin reservaciones"
            description="No se encontraron reservaciones confirmadas."
          />
        )}
      </div>
    </HotelCard>
  )
}

export default CheckInSearch