import React from 'react'

import CIcon from '@coreui/icons-react'
import { cilCheckCircle, cilWarning } from '@coreui/icons'

import HotelModal from './HotelModal'
import HotelButton from './HotelButton'

// MODAL CON EL RESULTADO DE UNA PETICION (POST, PUT, DELETE)
// resultado: null = cerrado, { ok, mensaje } = abierto
// onClose: se llama al dar Aceptar o cerrar el modal

const HotelResultModal = ({ resultado, onClose }) => {
  const exito = resultado?.ok

  return (
    <HotelModal
      visible={resultado !== null}
      onClose={onClose}
      title={exito ? 'Operación exitosa' : 'Error'}
      icon={
        <CIcon
          icon={exito ? cilCheckCircle : cilWarning}
          size="xl"
          className={exito ? 'text-success' : 'text-danger'}
        />
      }
      footer={
        <HotelButton color={exito ? 'success' : 'danger'} onClick={onClose}>
          Aceptar
        </HotelButton>
      }
    >
      {resultado?.mensaje}
    </HotelModal>
  )
}

export default HotelResultModal
