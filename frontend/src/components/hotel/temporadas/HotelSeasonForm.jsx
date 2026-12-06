
import React, { useId, useState } from 'react'
import {
  CCard,
  CCardBody,
  CForm,
  CFormInput,
  CFormCheck,
  CButton,
  CRow,
  CCol,
  CAlert,
} from '@coreui/react'

import CIcon from '@coreui/icons-react'
import { cilCalendar, cilSave } from '@coreui/icons'

import './temporadas.scss'

export const temporadaInicial = {
  nombre: '',
  fechaInicio: '',
  fechaFin: '',
  descuento: '',
  activo: true,
}

const HotelSeasonForm = ({
  values = temporadaInicial,
  onChange,
  onSubmit,
  onCancel,
  editing = false,
  disabled = false,
  loading = false,
  errors = {},
  error = '',
  title,
}) => {
  const id = useId()
  const [validar, setValidar] = useState(false)

  const bloqueado =
    disabled || loading || !onChange

  const porcentaje = Number(values.descuento)

  const erroresLocales = {
    nombre: !values.nombre?.trim()
      ? 'Ingresa el nombre de la temporada.'
      : '',

    fechaInicio: !values.fechaInicio
      ? 'Selecciona la fecha de inicio.'
      : '',

    fechaFin: !values.fechaFin
      ? 'Selecciona la fecha de finalización.'
      : values.fechaFin < values.fechaInicio
        ? 'La fecha final no puede ser anterior a la inicial.'
        : '',

    descuento:
      values.descuento === '' ||
      values.descuento == null ||
      !Number.isFinite(porcentaje) ||
      porcentaje < 0 ||
      porcentaje > 100
        ? 'Ingresa un porcentaje entre 0 y 100.'
        : '',
  }

  const actualizar = (campo, valor) => {
    onChange?.({
      ...values,
      [campo]: valor,
    })
  }

  const obtenerError = (campo) =>
    errors[campo] ||
    (validar ? erroresLocales[campo] : '')

  const guardar = (e) => {
    e.preventDefault()
    setValidar(true)

    if (
      bloqueado ||
      !onSubmit ||
      Object.values(erroresLocales).some(Boolean)
    ) {
      return
    }

    onSubmit({
      ...values,
      nombre: values.nombre.trim(),
      descuento: porcentaje,
      activo: Boolean(values.activo),
    })
  }

  return (
    <CCard className="hotel-season-form">
      <CCardBody>

        <div className="season-heading">
          <CIcon icon={cilCalendar} size="xl" />

          <div>
            <h3>
              {title ||
                (editing
                  ? 'Editar temporada'
                  : 'Configurar temporada')}
            </h3>

            <p>
              Configuración de descuentos del hotel.
            </p>
          </div>
        </div>

        {error && (
          <CAlert color="danger">
            {error}
          </CAlert>
        )}

        <CForm onSubmit={guardar} noValidate>

          <CRow className="g-3">

            <CCol xs={12}>
              <CFormInput
                id={`${id}-nombre`}
                label="Nombre de la temporada"
                placeholder="Ej. Temporada baja"
                value={values.nombre || ''}
                onChange={(e) =>
                  actualizar('nombre', e.target.value)
                }
                disabled={bloqueado}
                invalid={Boolean(obtenerError('nombre'))}
                feedbackInvalid={obtenerError('nombre')}
                required
              />
            </CCol>

            <CCol md={6}>
              <CFormInput
                id={`${id}-inicio`}
                type="date"
                label="Fecha de inicio"
                value={values.fechaInicio || ''}
                onChange={(e) =>
                  actualizar('fechaInicio', e.target.value)
                }
                disabled={bloqueado}
                invalid={Boolean(
                  obtenerError('fechaInicio')
                )}
                feedbackInvalid={
                  obtenerError('fechaInicio')
                }
                required
              />
            </CCol>

            <CCol md={6}>
              <CFormInput
                id={`${id}-fin`}
                type="date"
                label="Fecha de finalización"
                min={values.fechaInicio || undefined}
                value={values.fechaFin || ''}
                onChange={(e) =>
                  actualizar('fechaFin', e.target.value)
                }
                disabled={bloqueado}
                invalid={Boolean(obtenerError('fechaFin'))}
                feedbackInvalid={obtenerError('fechaFin')}
                required
              />
            </CCol>

            <CCol xs={12}>
              <CFormInput
                id={`${id}-descuento`}
                type="number"
                label="Porcentaje de descuento (%)"
                min={0}
                max={100}
                step="0.01"
                placeholder="Ej. 20"
                value={values.descuento ?? ''}
                onChange={(e) =>
                  actualizar('descuento', e.target.value)
                }
                disabled={bloqueado}
                invalid={Boolean(
                  obtenerError('descuento')
                )}
                feedbackInvalid={
                  obtenerError('descuento')
                }
                required
              />

              <small className="text-body-secondary">
                El descuento se aplicará según las
                reglas de la temporada.
              </small>
            </CCol>

            <CCol xs={12}>
              <CFormCheck
                id={`${id}-activo`}
                label="Temporada activa"
                checked={Boolean(values.activo)}
                onChange={(e) =>
                  actualizar('activo', e.target.checked)
                }
                disabled={bloqueado}
              />
            </CCol>

          </CRow>

          <hr />

          <div className="season-form-actions">

            {onCancel && (
              <CButton
                type="button"
                color="secondary"
                variant="outline"
                onClick={onCancel}
                disabled={loading}
              >
                Cancelar
              </CButton>
            )}

            <CButton
              type="submit"
              color="primary"
              className="season-save-button"
              disabled={bloqueado || !onSubmit}
            >
              <CIcon icon={cilSave} className="me-2" />

              {loading
                ? 'Guardando...'
                : editing
                  ? 'Guardar cambios'
                  : 'Guardar temporada'}
            </CButton>

          </div>

        </CForm>
      </CCardBody>
    </CCard>
  )
}

export default HotelSeasonForm
