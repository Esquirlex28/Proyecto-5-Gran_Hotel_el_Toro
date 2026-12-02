
import React from 'react'

import {
  CCard,
  CCardBody,
  CButton,
  CTable,
  CTableHead,
  CTableBody,
  CTableRow,
  CTableHeaderCell,
  CTableDataCell,
  CSpinner,
  CAlert,
} from '@coreui/react'

import CIcon from '@coreui/icons-react'

import {
  cilCalendar,
  cilPlus,
  cilPencil,
  cilPowerStandby,
} from '@coreui/icons'

import HotelSeasonStatus from './HotelSeasonStatus'
import './temporadas.scss'

const formatearFecha = (fecha) => {
  if (!fecha) return 'Sin definir'

  const [anio, mes, dia] = fecha.split('-')

  return `${dia}/${mes}/${anio}`
}

const HotelSeasonTable = ({
  temporadas = [],
  onCreate,
  onEdit,
  onToggle,
  fechaReferencia,
  loading = false,
  disabled = false,
  error = '',
  title = 'Temporadas y descuentos',
}) => {
  const bloqueado = disabled || loading

  return (
    <CCard className="hotel-season-table">
      <CCardBody>

        <div className="season-table-header">

          <div className="season-heading">
            <CIcon icon={cilCalendar} size="xl" />

            <div>
              <h3>{title}</h3>

              <p>
                Administra los períodos y descuentos.
              </p>
            </div>
          </div>

          {onCreate && (
            <CButton
              color="primary"
              className="season-save-button"
              onClick={onCreate}
              disabled={bloqueado}
            >
              <CIcon icon={cilPlus} className="me-2" />
              Nueva temporada
            </CButton>
          )}

        </div>

        {error && (
          <CAlert color="danger">
            {error}
          </CAlert>
        )}

        {loading ? (
          <div className="season-empty">
            <CSpinner size="sm" />
            <p>Cargando temporadas...</p>
          </div>
        ) : temporadas.length === 0 ? (
          <div className="season-empty">
            <CIcon icon={cilCalendar} size="3xl" />

            <h5>No hay temporadas registradas</h5>

            <p>
              Las temporadas aparecerán en esta tabla.
            </p>
          </div>
        ) : (
          <CTable
            responsive
            hover
            align="middle"
            className="mb-0"
          >
            <CTableHead>
              <CTableRow>
                <CTableHeaderCell>
                  Temporada
                </CTableHeaderCell>

                <CTableHeaderCell>
                  Fecha de inicio
                </CTableHeaderCell>

                <CTableHeaderCell>
                  Fecha de finalización
                </CTableHeaderCell>

                <CTableHeaderCell>
                  Descuento
                </CTableHeaderCell>

                <CTableHeaderCell>
                  Estado
                </CTableHeaderCell>

                {(onEdit || onToggle) && (
                  <CTableHeaderCell>
                    Acciones
                  </CTableHeaderCell>
                )}
              </CTableRow>
            </CTableHead>

            <CTableBody>

              {temporadas.map((temporada, index) => (
                <CTableRow
                  key={temporada.id ?? index}
                >

                  <CTableDataCell>
                    <strong>
                      {temporada.nombre}
                    </strong>
                  </CTableDataCell>

                  <CTableDataCell>
                    {formatearFecha(
                      temporada.fechaInicio
                    )}
                  </CTableDataCell>

                  <CTableDataCell>
                    {formatearFecha(
                      temporada.fechaFin
                    )}
                  </CTableDataCell>

                  <CTableDataCell>
                    <span className="season-discount-value">
                      {temporada.descuento}%
                    </span>
                  </CTableDataCell>

                  <CTableDataCell>
                    <HotelSeasonStatus
                      fechaInicio={temporada.fechaInicio}
                      fechaFin={temporada.fechaFin}
                      activo={Boolean(temporada.activo)}
                      fechaReferencia={fechaReferencia}
                    />
                  </CTableDataCell>

                  {(onEdit || onToggle) && (
                    <CTableDataCell>
                      <div className="season-table-actions">

                        {onEdit && (
                          <CButton
                            size="sm"
                            color="info"
                            variant="outline"
                            title="Editar temporada"
                            aria-label={`Editar ${temporada.nombre}`}
                            disabled={bloqueado}
                            onClick={() =>
                              onEdit(temporada)
                            }
                          >
                            <CIcon icon={cilPencil} />
                          </CButton>
                        )}

                        {onToggle && (
                          <CButton
                            size="sm"
                            color={
                              temporada.activo
                                ? 'danger'
                                : 'success'
                            }
                            variant="outline"
                            title={
                              temporada.activo
                                ? 'Desactivar temporada'
                                : 'Activar temporada'
                            }
                            aria-label={
                              temporada.activo
                                ? `Desactivar ${temporada.nombre}`
                                : `Activar ${temporada.nombre}`
                            }
                            disabled={bloqueado}
                            onClick={() =>
                              onToggle(
                                temporada,
                                !temporada.activo
                              )
                            }
                          >
                            <CIcon
                              icon={cilPowerStandby}
                            />
                          </CButton>
                        )}

                      </div>
                    </CTableDataCell>
                  )}

                </CTableRow>
              ))}

            </CTableBody>
          </CTable>
        )}

      </CCardBody>
    </CCard>
  )
}

export default HotelSeasonTable
