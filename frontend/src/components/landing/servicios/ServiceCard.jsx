import React from 'react'
import {
  CCard,
  CCardImage,
  CCardBody,
  CCardFooter,
  CButton,
  CBadge,
} from '@coreui/react'

import CIcon from '@coreui/icons-react'
import { cilPlus, cilCheck } from '@coreui/icons'

const ServiceCard = ({
  servicio = {},
  cantidad = 0,
  onAdd,
  disabled = false,
}) => {
  const {
    nombre,
    descripcion,
    imagen,
    categoria,
    precio = 0,
    unidad = 'servicio',
    disponible = true,
  } = servicio

  const precioFormateado = new Intl.NumberFormat('es-HN', {
    style: 'currency',
    currency: 'HNL',
  }).format(precio)

  return (
    <CCard className="service-card h-100">

      <div className="service-card-image">

        {imagen ? (
          <CCardImage
            orientation="top"
            src={imagen}
            alt={nombre}
            loading="lazy"
          />
        ) : (
          <div className="service-image-placeholder">
            Sin fotografía
          </div>
        )}

        {categoria && (
          <CBadge className="service-card-category">
            {categoria}
          </CBadge>
        )}

      </div>

      <CCardBody>

        <h3 className="service-card-title">
          {nombre}
        </h3>

        <p className="service-card-description">
          {descripcion}
        </p>

        <div className="service-card-price">
          <strong>{precioFormateado}</strong>
          <span> / {unidad}</span>
        </div>

        {cantidad > 0 && (
          <div className="service-card-selected">
            <CIcon icon={cilCheck} className="me-1" />
            {cantidad} en el carrito
          </div>
        )}

      </CCardBody>

      <CCardFooter>

        <CButton
          type="button"
          color="primary"
          className="service-add-button w-100"
          disabled={disabled || !disponible || !onAdd}
          onClick={() => onAdd?.(servicio)}
        >
          {disponible && (
            <CIcon icon={cilPlus} className="me-2" />
          )}

          {disponible
            ? 'Agregar al carrito'
            : 'No disponible'}
        </CButton>

      </CCardFooter>

    </CCard>
  )
}

export default ServiceCard