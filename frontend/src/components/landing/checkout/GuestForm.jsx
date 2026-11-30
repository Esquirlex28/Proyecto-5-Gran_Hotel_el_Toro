import React, { useId, useState } from 'react'
import {
  CRow,
  CCol,
  CFormInput,
  CFormTextarea,
  CFormSelect,
  CButton,
} from '@coreui/react'

import CIcon from '@coreui/icons-react'
import { cilUser, cilPencil, cilCheck } from '@coreui/icons'

const GuestForm = ({
  values = {},
  errors = {},
  onChange,
  disabled = false,
  showIdentity = true,
  permitirEdicion = true,
  loading = false,
}) => {
  const id = useId()
  const [editando, setEditando] = useState(false)

  const campos = [
    { name: 'nombre', label: 'Nombres', type: 'text' },
    { name: 'apellido', label: 'Apellidos', type: 'text' },
    { name: 'correo', label: 'Correo electrónico', type: 'email' },
    { name: 'telefono', label: 'Teléfono', type: 'tel' },
    { name: 'nacionalidad', label: 'Nacionalidad', type: 'text' },
  ]

  return (
    <div className="checkout-guest-form">

      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">

        <h3 className="checkout-section-title mb-0">
          <CIcon icon={cilUser} className="me-2" />
          Datos del huésped
        </h3>

        {permitirEdicion && onChange && (
          <CButton
            type="button"
            color="primary"
            variant="outline"
            size="sm"
            disabled={disabled || loading}
            onClick={() => setEditando(!editando)}
          >
            <CIcon
              icon={editando ? cilCheck : cilPencil}
              className="me-2"
            />

            {editando ? 'Finalizar edición' : 'Editar datos'}
          </CButton>
        )}

      </div>

      <p className="checkout-section-description">
        Verifica que los datos del huésped sean correctos.
      </p>

      {loading ? (
        <p className="text-body-secondary">
          Cargando datos del cliente...
        </p>
      ) : (
        <>

          <CRow className="g-3">

            {campos.map((campo) => (
              <CCol md={6} key={campo.name}>

                {editando ? (
                  <CFormInput
                    id={`${id}-${campo.name}`}
                    name={campo.name}
                    label={campo.label}
                    type={campo.type}
                    value={values[campo.name] || ''}
                    onChange={onChange}
                    invalid={Boolean(errors[campo.name])}
                    feedbackInvalid={errors[campo.name]}
                    disabled={disabled}
                    required
                  />
                ) : (
                  <div className="guest-data-item">
                    <span>{campo.label}</span>
                    <strong>
                      {values[campo.name] || 'No registrado'}
                    </strong>
                  </div>
                )}

              </CCol>
            ))}

            {showIdentity && (
              <>
                <CCol md={6}>

                  {editando ? (
                    <CFormSelect
                      id={`${id}-tipoDocumento`}
                      name="tipoDocumento"
                      label="Tipo de documento"
                      value={values.tipoDocumento || ''}
                      onChange={onChange}
                      disabled={disabled}
                      invalid={Boolean(errors.tipoDocumento)}
                      feedbackInvalid={errors.tipoDocumento}
                      required
                    >
                      <option value="">Seleccionar documento</option>
                      <option value="identidad">Identidad</option>
                      <option value="pasaporte">Pasaporte</option>
                      <option value="otro">Otro documento</option>
                    </CFormSelect>
                  ) : (
                    <div className="guest-data-item">
                      <span>Tipo de documento</span>
                      <strong>
                        {values.tipoDocumento || 'No registrado'}
                      </strong>
                    </div>
                  )}

                </CCol>

                <CCol md={6}>

                  {editando ? (
                    <CFormInput
                      id={`${id}-identidad`}
                      name="identidad"
                      label="Número de documento"
                      value={values.identidad || ''}
                      onChange={onChange}
                      disabled={disabled}
                      invalid={Boolean(errors.identidad)}
                      feedbackInvalid={errors.identidad}
                      required
                    />
                  ) : (
                    <div className="guest-data-item">
                      <span>Número de documento</span>
                      <strong>
                        {values.identidad || 'No registrado'}
                      </strong>
                    </div>
                  )}

                </CCol>
              </>
            )}

            <CCol xs={12}>
              <CFormTextarea
                id={`${id}-observaciones`}
                name="observaciones"
                label="Solicitudes especiales (opcional)"
                placeholder="¿Necesitas algo especial durante tu estancia?"
                rows={3}
                maxLength={500}
                value={values.observaciones || ''}
                onChange={onChange}
                disabled={disabled || !onChange}
              />
            </CCol>

          </CRow>

        </>
      )}

    </div>
  )
}

export default GuestForm