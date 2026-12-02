import React from 'react'

import { HotelClientCard } from '../../../components/hotel'

const DatosCliente = ({ cliente, paises = [], onEdit }) => {
  const pais = paises.find((p) => p.ID_Pais === cliente.ID_Pais)

  const datosCard = {
    id: cliente.ID_Huesped,
    nombre: [cliente.Primer_Nombre, cliente.Segundo_Nombre].filter(Boolean).join(' '),
    apellido: [cliente.Primer_Apellido, cliente.Segundo_Apellido].filter(Boolean).join(' '),
    identidad: cliente.DNI || cliente.Pasaporte,
    correo: cliente.Correo,
    telefono: cliente.Telefono,
    nacionalidad: pais?.Nacionalidad,
    estado: 'Activo',
  }

  return <HotelClientCard cliente={datosCard} onEdit={onEdit} />
}

export default DatosCliente
