import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { CListGroup, CListGroupItem } from '@coreui/react'

import CIcon from '@coreui/icons-react'

import {
  cilArrowLeft,
  cilPencil,
  cilTrash,
  cilTags,
  cilPeople,
  cilDollar,
  cilBuilding,
  cilWindow,
  cilStar,
  cilCheckCircle,
  cilWarning,
} from '@coreui/icons'

import { obtenerImagenHabitacion } from './imagenesHabitacion'

import { getHabitacion, deleteHabitacion } from '../../service/api'

import {
  HotelButton,
  HotelCard,
  HotelConfirm,
  HotelModal,
  HotelAlert,
  HotelPageHeader,
  HotelLoader,
  HotelBadge,
} from '../../components/hotel'

const coloresEstado = {
  Disponible: 'success',
  Ocupada: 'danger',
  Mantenimiento: 'warning',
  Reservada: 'info',
  Limpieza: 'info',
}

const DetallesHabitacion = () => {
  const { id } = useParams()
  const navigate = useNavigate()

  const [modalEliminar, setModalEliminar] = useState(false)
  const [eliminando, setEliminando] = useState(false)
  // RESULTADO DEL DELETE: null = sin mostrar, { ok, mensaje } = mostrar modal
  const [resultado, setResultado] = useState(null)
  const [habitacion, setHabitacion] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  // OBTENER INFORMACION DE LA HABITACION

  useEffect(() => {
    getHabitacion(id)
      .then((res) => {
        if (!res.ok) {
          setError(res.mensaje)
        }
        setHabitacion(res.datos)
        setCargando(false)
      })
      .catch((e) => setError(e.mensaje))
  }, [])

  // ELIMINAR HABITACION

  const eliminarHabitacion = (e) => {
    e?.preventDefault()

    setEliminando(true)

    deleteHabitacion(id)
      // El backend responde { ok, mensaje } tanto si sale bien como si falla
      .then((res) => {
        setResultado({
          ok: Boolean(res.ok),
          mensaje: res.mensaje || (res.ok ? 'Habitación eliminada.' : 'No fue posible eliminar.'),
        })
      })
      .catch(() => {
        setResultado({ ok: false, mensaje: 'No fue posible conectar con el servidor.' })
      })
      .finally(() => {
        setEliminando(false)
        setModalEliminar(false)
      })
  }

  // CERRAR EL MODAL DEL RESULTADO: si se elimino se regresa a la lista

  const cerrarResultado = () => {
    const exito = resultado?.ok

    setResultado(null)

    if (exito) {
      navigate('/panel/habitaciones')
    }
  }

  // INDICADOR DE CARGA

  if (cargando) {
    return <HotelLoader message="Cargando información de la habitación..." />
  }

  // ERROR DE CONEXION

  if (error) {
    return (
      <>
        <HotelButton
          color="secondary"
          variant="outline"
          icon={cilArrowLeft}
          onClick={() => navigate('/panel/habitaciones')}
        >
          Volver
        </HotelButton>

        <HotelAlert color="danger" title="Error" className="mt-4">
          {error}
        </HotelAlert>
      </>
    )
  }

  if (!habitacion) return null

  // LISTA DE COMODIDADES (VIENEN SEPARADAS POR COMAS DESDE LA VISTA)

  const comodidades = habitacion.Comodidades
    ? habitacion.Comodidades.split(',')
        .map((c) => c.trim())
        .filter(Boolean)
    : []

  return (
    <>
      {/* IMAGEN PRINCIPAL DE LA HABITACION */}

      <div
        className="position-relative overflow-hidden rounded-3 shadow mb-4"
        style={{ height: '22rem' }}
      >
        <img
          src={obtenerImagenHabitacion(habitacion.Nombre_Tipo)}
          alt={`Habitación ${habitacion.Numero_Habitacion}`}
          className="position-absolute top-0 start-0 w-100 h-100 object-fit-cover"
        />

        {/* DEGRADADO DE LA IMAGEN */}

        <div
          className="position-absolute top-0 start-0 w-100 h-100"
          style={{
            background: 'linear-gradient(to top, rgba(0,0,0,.65), rgba(0,0,0,0) 55%)',
          }}
        />

        <h1 className="position-absolute bottom-0 start-0 m-4 h2 text-white">
          Gestión de la habitación #{habitacion.Numero_Habitacion}
        </h1>

        {/* BOTON VOLVER */}

        <HotelButton
          color="light"
          size="sm"
          icon={cilArrowLeft}
          className="position-absolute top-0 start-0 m-3 shadow-sm"
          onClick={() => navigate('/panel/habitaciones')}
        >
          Volver
        </HotelButton>
      </div>

      {/* ENCABEZADO Y ACCIONES */}

      <HotelPageHeader
        title="Detalles de la habitación"
        description="Consulte y gestione la información de la habitación."
        actions={
          <div className="d-flex flex-wrap gap-2">
            <HotelButton
              color="primary"
              variant="outline"
              icon={cilPencil}
              onClick={() => navigate(`/panel/habitaciones/${id}/editar`)}
            >
              Modificar
            </HotelButton>

            <HotelButton
              color="danger"
              variant="outline"
              icon={cilTrash}
              onClick={() => setModalEliminar(true)}
            >
              Eliminar
            </HotelButton>
          </div>
        }
      />

      {/* INFORMACION GENERAL */}

      <HotelCard
        title="Información general"
        subtitle="Características de la habitación"
        className="mb-4"
      >
        <CListGroup flush>
          {/* ESTADO */}

          <CListGroupItem className="d-flex justify-content-between align-items-center px-0 py-3">
            <span>
              <CIcon icon={cilTags} className="me-2 text-body-secondary" />
              Estado
            </span>

            <HotelBadge color={coloresEstado[habitacion.Nombre_Estado] ?? 'secondary'}>
              {habitacion.Nombre_Estado}
            </HotelBadge>
          </CListGroupItem>

          {/* TIPO DE HABITACION */}

          <CListGroupItem className="d-flex justify-content-between align-items-center px-0 py-3">
            <span>
              <CIcon icon={cilTags} className="me-2 text-body-secondary" />
              Tipo
            </span>

            <strong>{habitacion.Nombre_Tipo}</strong>
          </CListGroupItem>

          {/* CAPACIDAD */}

          <CListGroupItem className="d-flex justify-content-between align-items-center px-0 py-3">
            <span>
              <CIcon icon={cilPeople} className="me-2 text-body-secondary" />
              Capacidad
            </span>

            <strong>{habitacion.Capacidad_Maxima} Persona(s)</strong>
          </CListGroupItem>

          {/* TARIFA */}

          <CListGroupItem className="d-flex justify-content-between align-items-center px-0 py-3">
            <span>
              <CIcon icon={cilDollar} className="me-2 text-body-secondary" />
              Tarifa
            </span>

            <strong>{habitacion.Tarifa_Base}</strong>
          </CListGroupItem>

          {/* PISO */}

          <CListGroupItem className="d-flex justify-content-between align-items-center px-0 py-3">
            <span>
              <CIcon icon={cilBuilding} className="me-2 text-body-secondary" />
              Piso
            </span>

            <strong>{habitacion.Nombre_Piso}</strong>
          </CListGroupItem>

          {/* VISTA */}

          <CListGroupItem className="d-flex justify-content-between align-items-center px-0 py-3">
            <span>
              <CIcon icon={cilWindow} className="me-2 text-body-secondary" />
              Vistas
            </span>

            <strong>{habitacion.Tipo_Vista}</strong>
          </CListGroupItem>

          {/* COMODIDADES */}

          <CListGroupItem className="d-flex justify-content-between align-items-start gap-3 px-0 py-3">
            <span className="text-nowrap">
              <CIcon icon={cilStar} className="me-2 text-body-secondary" />
              Comodidades
            </span>

            {comodidades.length > 0 ? (
              <div className="d-flex flex-wrap justify-content-end gap-2">
                {comodidades.map((comodidad) => (
                  <HotelBadge key={comodidad} color="secondary">
                    {comodidad}
                  </HotelBadge>
                ))}
              </div>
            ) : (
              <span className="text-body-secondary">Sin comodidades</span>
            )}
          </CListGroupItem>
        </CListGroup>
      </HotelCard>

      {/* VENTANA DE CONFIRMACION */}

      <HotelConfirm
        visible={modalEliminar}
        onClose={() => setModalEliminar(false)}
        onConfirm={eliminarHabitacion}
        loading={eliminando}
        title="Eliminar habitación"
        message={`¿Seguro que deseas eliminar la habitación #${habitacion.Numero_Habitacion}?`}
        confirmText="Eliminar"
        cancelText="Cancelar"
        color="danger"
        icon={cilTrash}
        confirmIcon={cilTrash}
      >
        Esta acción no se puede deshacer.
      </HotelConfirm>

      {/* MODAL CON EL RESULTADO DEL DELETE */}

      <HotelModal
        visible={resultado !== null}
        onClose={cerrarResultado}
        title={resultado?.ok ? 'Operación exitosa' : 'Error'}
        icon={
          <CIcon
            icon={resultado?.ok ? cilCheckCircle : cilWarning}
            size="xl"
            className={resultado?.ok ? 'text-success' : 'text-danger'}
          />
        }
        footer={
          <HotelButton color={resultado?.ok ? 'success' : 'danger'} onClick={cerrarResultado}>
            Aceptar
          </HotelButton>
        }
      >
        {resultado?.mensaje}
      </HotelModal>
    </>
  )
}

export default DetallesHabitacion
