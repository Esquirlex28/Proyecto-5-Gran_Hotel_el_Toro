import React, { useState } from 'react'
import HotelCard from '../HotelCard'
import HotelInput from '../HotelInput'
import HotelButton from '../HotelButton'
import HotelEmpty from '../HotelEmpty'

const CheckOutSearch = ({
  estancias = [],
  onSelect,
}) => {
  const [busqueda, setBusqueda] = useState('')

  const resultados = estancias.filter((item) =>
    !item.fechaSalida &&
    `${item.codigo} ${item.huesped} ${item.habitacion}`
      .toLowerCase()
      .includes(busqueda.trim().toLowerCase()),
  )

  return (
    <HotelCard title="Buscar estancia activa">
      <HotelInput
        label="Buscar huésped o habitación"
        value={busqueda}
        onChange={(e) => setBusqueda(e.target.value)}
      />

      <div className="mt-3">
        {resultados.map((item) => (
          <div
            key={item.id}
            className="border rounded p-3 mb-2 d-flex justify-content-between align-items-center gap-2"
          >
            <div>
              <strong>{item.huesped}</strong>
              <div>Habitación {item.habitacion}</div>
              <small>{item.codigo}</small>
            </div>

            <HotelButton
              type="button"
              onClick={() => onSelect?.(item)}
            >
              Seleccionar
            </HotelButton>
          </div>
        ))}

        {!resultados.length && (
          <HotelEmpty
            title="Sin estancias activas"
            description="No se encontraron resultados."
          />
        )}
      </div>
    </HotelCard>
  )
}

export default CheckOutSearch