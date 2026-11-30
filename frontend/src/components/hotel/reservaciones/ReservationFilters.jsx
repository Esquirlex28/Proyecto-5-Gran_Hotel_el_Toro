
import React from 'react'
import { CRow, CCol } from '@coreui/react'

import HotelCard from '../HotelCard'
import HotelInput from '../HotelInput'
import HotelSelect from '../HotelSelect'
import HotelButton from '../HotelButton'

const ReservationFilters = ({
  filtros = {},
  habitaciones = [],
  onChange,
}) => {
  const cambiarFiltro = (e) => {
    const { name, value } = e.target

    onChange?.({
      ...filtros,
      [name]: value,
    })
  }

  const limpiarFiltros = () => {
    onChange?.({
      busqueda: '',
      estado: '',
      habitacion: '',
    })
  }

  return (
    <HotelCard
      title="Filtros de reservaciones"
      className="mb-4"
    >
      <CRow className="g-3 align-items-end">

        <CCol lg={5} md={6}>
          <HotelInput
            label="Buscar reservación"
            name="busqueda"
            value={filtros.busqueda || ''}
            placeholder="Código o nombre del huésped"
            onChange={cambiarFiltro}
          />
        </CCol>

        <CCol lg={3} md={6}>
          <HotelSelect
            label="Estado"
            name="estado"
            value={filtros.estado || ''}
            onChange={cambiarFiltro}
          >
            <option value="">Todos</option>
            <option value="1">Confirmada</option>
            <option value="2">En curso</option>
            <option value="3">Finalizada</option>
            <option value="4">Cancelada</option>
          </HotelSelect>
        </CCol>

        <CCol lg={2} md={6}>
          <HotelSelect
            label="Habitación"
            name="habitacion"
            value={filtros.habitacion || ''}
            onChange={cambiarFiltro}
          >
            <option value="">Todas</option>

            {habitaciones.map((habitacion) => (
              <option
                key={habitacion.id}
                value={habitacion.numero}
              >
                {habitacion.numero}
              </option>
            ))}
          </HotelSelect>
        </CCol>

        <CCol lg={2} md={6}>
          <HotelButton
            type="button"
            color="secondary"
            variant="outline"
            className="w-100"
            onClick={limpiarFiltros}
          >
            Limpiar
          </HotelButton>
        </CCol>

      </CRow>
    </HotelCard>
  )
}

export default ReservationFilters
