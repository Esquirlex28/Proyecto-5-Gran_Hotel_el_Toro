import React, { useEffect, useState } from 'react'
import { CRow, CCol } from '@coreui/react'

import CIcon from '@coreui/icons-react'
import { cilPlus, cilTrash, cilStar } from '@coreui/icons'

import {
  HotelButton,
  HotelTable,
  HotelModal,
  HotelAlert,
  HotelLoader,
  HotelSelect,
  HotelInput,
} from '../../components/hotel'

import {
  getComodidadesPorTipo,
  getComodidades,
  postComodidadTipo,
  deleteComodidadTipo,
} from '../../service/api'

const formularioVacio = { ID_Comodidad: '', Observaciones: '' }

// VENTANA PARA VER, AGREGAR Y QUITAR COMODIDADES DE UN TIPO DE HABITACION
// tipo: el tipo de habitacion seleccionado
// onClose: se llama al cerrar la ventana

const ComodidadesTipoModal = ({ tipo, onClose }) => {
  const [comodidades, setComodidades] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  // CATALOGO DE COMODIDADES (para el select de agregar)
  const [catalogo, setCatalogo] = useState([])

  // FORMULARIO PARA AGREGAR UNA COMODIDAD
  const [nuevaComodidad, setNuevaComodidad] = useState(formularioVacio)
  const [guardando, setGuardando] = useState(false)

  // RESULTADO DE AGREGAR / QUITAR: null = nada, { ok, mensaje } = alerta
  const [mensaje, setMensaje] = useState(null)

  // PEDIR LAS COMODIDADES ASIGNADAS AL TIPO

  const cargarComodidades = () => {
    getComodidadesPorTipo(tipo.ID_Tipo_Habitacion)
      .then((res) => {
        if (!res.ok) {
          setError(res.mensaje)
          return
        }
        setComodidades(res.datos)
      })
      .catch(() => setError('No fue posible conectar con el servidor.'))
      .finally(() => setCargando(false))
  }

  // AL ABRIR: comodidades del tipo + catalogo completo

  useEffect(() => {
    cargarComodidades()

    getComodidades()
      .then((res) => {
        if (res.ok) {
          setCatalogo(res.datos)
        }
      })
      .catch(() => setError('No fue posible obtener el catálogo de comodidades.'))
  }, [])

  // COMODIDADES QUE SE PUEDEN AGREGAR
  // Solo las activas y que este tipo todavia no tiene (se compara por nombre
  // porque la lista de asignadas no trae el ID_Comodidad)

  const nombresAsignados = comodidades.map((c) => c.Nombre_Comodidad)

  const comodidadesDisponibles = catalogo.filter(
    (c) => Number(c.Estado) === 1 && !nombresAsignados.includes(c.Nombre_Comodidad),
  )

  // CAMBIOS EN LOS CAMPOS DEL FORMULARIO

  const handleChange = (e) => {
    const { name, value } = e.target
    setNuevaComodidad((prev) => ({ ...prev, [name]: value }))
  }

  // AGREGAR UNA COMODIDAD AL TIPO

  const agregarComodidad = (e) => {
    e.preventDefault()

    setGuardando(true)
    setMensaje(null)

    postComodidadTipo({
      ID_Tipo_Habitacion: tipo.ID_Tipo_Habitacion,
      ID_Comodidad: Number(nuevaComodidad.ID_Comodidad),
      Observaciones: nuevaComodidad.Observaciones,
    })
      .then((res) => {
        setMensaje({
          ok: Boolean(res.ok),
          mensaje: res.mensaje || (res.ok ? 'Comodidad agregada.' : 'No fue posible agregar.'),
        })

        if (res.ok) {
          setNuevaComodidad(formularioVacio)
          cargarComodidades()
        }
      })
      .catch(() => setMensaje({ ok: false, mensaje: 'No fue posible conectar con el servidor.' }))
      .finally(() => setGuardando(false))
  }

  // QUITAR UNA COMODIDAD DEL TIPO

  const quitarComodidad = (c) => {
    setMensaje(null)

    deleteComodidadTipo(c.ID_Tipo_Habitacion_Comodidad)
      .then((res) => {
        setMensaje({
          ok: Boolean(res.ok),
          mensaje: res.mensaje || (res.ok ? 'Comodidad quitada.' : 'No fue posible quitar.'),
        })

        if (res.ok) {
          cargarComodidades()
        }
      })
      .catch(() => setMensaje({ ok: false, mensaje: 'No fue posible conectar con el servidor.' }))
  }

  // COLUMNAS DE LA TABLA

  const columns = [
    {
      key: 'Nombre_Comodidad',
      label: 'Comodidad',
      render: (c) => (
        <>
          <CIcon icon={cilStar} className="me-2 text-body-secondary" />
          <strong>{c.Nombre_Comodidad}</strong>
        </>
      ),
    },
    {
      key: 'Observaciones',
      label: 'Observaciones',
      render: (c) => <span className="text-body-secondary">{c.Observaciones || '—'}</span>,
    },
    {
      key: 'acciones',
      label: '',
      className: 'text-end',
      render: (c) => (
        <HotelButton
          color="danger"
          size="sm"
          variant="outline"
          icon={cilTrash}
          onClick={() => quitarComodidad(c)}
        >
          Quitar
        </HotelButton>
      ),
    },
  ]

  return (
    <HotelModal
      visible
      onClose={onClose}
      title={`Comodidades de ${tipo.Nombre_Tipo}`}
      subtitle="Comodidades asignadas al tipo de habitación"
      size="lg"
      footer={
        <HotelButton color="secondary" onClick={onClose}>
          Cerrar
        </HotelButton>
      }
    >
      {/* ERROR AL CARGAR */}

      {error && (
        <HotelAlert color="danger" title="Error de conexión">
          {error}
        </HotelAlert>
      )}

      {/* RESULTADO DE AGREGAR / QUITAR */}

      {mensaje && (
        <HotelAlert
          color={mensaje.ok ? 'success' : 'danger'}
          className="mb-3"
          dismissible
          onClose={() => setMensaje(null)}
        >
          {mensaje.mensaje}
        </HotelAlert>
      )}

      {/* FORMULARIO PARA AGREGAR COMODIDAD */}

      {!error && (
        <form onSubmit={agregarComodidad} className="mb-4">
          <CRow className="g-2 align-items-end">
            <CCol md={5}>
              <HotelSelect
                label="Comodidad"
                name="ID_Comodidad"
                required
                disabled={guardando}
                value={nuevaComodidad.ID_Comodidad}
                onChange={handleChange}
              >
                <option value="" disabled>
                  {comodidadesDisponibles.length > 0
                    ? 'Seleccione una comodidad'
                    : 'No hay comodidades por agregar'}
                </option>
                {comodidadesDisponibles.map((c) => (
                  <option key={c.ID_Comodidad} value={c.ID_Comodidad}>
                    {c.Nombre_Comodidad}
                  </option>
                ))}
              </HotelSelect>
            </CCol>

            <CCol md={5}>
              <HotelInput
                label="Observaciones"
                name="Observaciones"
                placeholder="Opcional"
                maxLength={250}
                disabled={guardando}
                value={nuevaComodidad.Observaciones}
                onChange={handleChange}
              />
            </CCol>

            <CCol md={2}>
              <HotelButton
                type="submit"
                color="primary"
                icon={cilPlus}
                className="w-100"
                disabled={guardando || !nuevaComodidad.ID_Comodidad}
              >
                Agregar
              </HotelButton>
            </CCol>
          </CRow>
        </form>
      )}

      {/* TABLA DE COMODIDADES ASIGNADAS */}

      {cargando ? (
        <HotelLoader message="Cargando comodidades..." />
      ) : (
        !error && (
          <HotelTable
            columns={columns}
            data={comodidades}
            rowKey="ID_Tipo_Habitacion_Comodidad"
            emptyMessage="Este tipo no tiene comodidades asignadas."
          />
        )
      )}
    </HotelModal>
  )
}

export default ComodidadesTipoModal
