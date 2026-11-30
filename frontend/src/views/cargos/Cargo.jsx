import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import CIcon from '@coreui/icons-react'
import { cilPlus, cilBriefcase, cilPencil, cilTrash } from '@coreui/icons'

import {
  HotelPageHeader,
  HotelButton,
  HotelCard,
  HotelTable,
  HotelSearch,
  HotelConfirm,
  HotelResultModal,
  HotelAlert,
  HotelLoader,
} from '../../components/hotel'

import { getCargos, deleteCargo } from '../../service/api'

const Cargo = () => {
  const navigate = useNavigate()

  const [cargos, setCargos] = useState([])
  const [busqueda, setBusqueda] = useState('')
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  // ELIMINAR: cargo seleccionado (null = confirmacion cerrada)
  const [cargoEliminar, setCargoEliminar] = useState(null)
  const [eliminando, setEliminando] = useState(false)

  // RESULTADO DEL DELETE: null = sin mostrar, { ok, mensaje } = mostrar modal
  const [resultado, setResultado] = useState(null)

  // OBTENER CARGOS DESDE EL BACKEND

  const cargarCargos = () => {
    getCargos()
      .then((res) => {
        if (!res.ok) {
          setError(res.mensaje)
          return
        }
        setCargos(res.datos)
      })
      .catch(() => setError('No fue posible conectar con el servidor.'))
      .finally(() => setCargando(false))
  }

  useEffect(() => {
    cargarCargos()
  }, [])

  // ELIMINAR CARGO

  const eliminarCargo = () => {
    setEliminando(true)

    deleteCargo(cargoEliminar.ID_Cargo)
      // El backend responde { ok, mensaje } tanto si sale bien como si falla
      .then((res) => {
        setResultado({
          ok: Boolean(res.ok),
          mensaje: res.mensaje || (res.ok ? 'Cargo eliminado.' : 'No fue posible eliminar.'),
        })

        // Si se elimino, se vuelve a pedir la lista para que ya no aparezca
        if (res.ok) {
          cargarCargos()
        }
      })
      .catch(() => setResultado({ ok: false, mensaje: 'No fue posible conectar con el servidor.' }))
      .finally(() => {
        setEliminando(false)
        setCargoEliminar(null)
      })
  }

  // BUSCADOR DE CARGOS

  const cargosFiltrados = cargos.filter((c) =>
    [c.Nombre_Cargo, c.Descripcion, c.Salario_Base]
      .map((valor) => String(valor ?? ''))
      .join(' ')
      .toLowerCase()
      .includes(busqueda.trim().toLowerCase()),
  )

  // COLUMNAS DE LA TABLA

  const columns = [
    {
      key: 'ID_Cargo',
      label: '#',
    },
    {
      key: 'Nombre_Cargo',
      label: 'Nombre',
      render: (c) => (
        <>
          <CIcon icon={cilBriefcase} className="me-2 text-body-secondary" />
          <strong>{c.Nombre_Cargo}</strong>
        </>
      ),
    },
    {
      key: 'Descripcion',
      label: 'Descripción',
      render: (c) => <span className="text-body-secondary">{c.Descripcion}</span>,
    },
    {
      key: 'Salario_Base',
      label: 'Salario base',
      render: (c) => (
        <>
          <span className="me-1 text-body-secondary">L</span>
          {Number(c.Salario_Base).toFixed(2)}
        </>
      ),
    },
    {
      key: 'acciones',
      label: 'Acciones',
      className: 'text-center',
      render: (c) => (
        <div className="d-flex flex-wrap justify-content-center gap-2">
          <HotelButton
            color="primary"
            size="sm"
            variant="outline"
            icon={cilPencil}
            onClick={() => navigate(`/panel/cargos/${c.ID_Cargo}/editar`)}
          >
            Modificar
          </HotelButton>

          <HotelButton
            color="danger"
            size="sm"
            variant="outline"
            icon={cilTrash}
            onClick={() => setCargoEliminar(c)}
          >
            Eliminar
          </HotelButton>
        </div>
      ),
    },
  ]

  return (
    <>
      {/* ENCABEZADO PRINCIPAL */}

      <HotelPageHeader
        title="CRUD de los cargos de empleados"
        description="Aquí encontrarás todos los cargos de los empleados para poder gestionarlos."
        icon={cilBriefcase}
        actions={
          <HotelButton
            color="primary"
            variant="outline"
            icon={cilPlus}
            onClick={() => navigate('/panel/cargos/form')}
          >
            Crear cargo
          </HotelButton>
        }
      />

      {/* MENSAJE DE ERROR */}

      {error && (
        <HotelAlert color="danger" title="Error de conexión" className="mb-4">
          {error}
        </HotelAlert>
      )}

      {/* TARJETA CON BUSCADOR Y TABLA */}

      <HotelCard
        title="Cargos de empleados"
        subtitle="Puestos de trabajo y su salario base"
        className="mb-4"
      >
        <div className="mb-4">
          <HotelSearch
            value={busqueda}
            placeholder="Buscar cargo..."
            disabled={cargando || Boolean(error)}
            onChange={(e) => setBusqueda(e.target.value)}
            onClear={() => setBusqueda('')}
          />
        </div>

        {/* INDICADOR DE CARGA */}

        {cargando ? (
          <HotelLoader message="Cargando cargos..." />
        ) : (
          !error && (
            <>
              <p className="text-body-secondary mb-3">
                Mostrando {cargosFiltrados.length} de {cargos.length} cargos.
              </p>

              <HotelTable
                columns={columns}
                data={cargosFiltrados}
                rowKey="ID_Cargo"
                emptyMessage={
                  busqueda.trim() ? 'No se encontraron cargos.' : 'No hay cargos registrados.'
                }
              />
            </>
          )
        )}
      </HotelCard>

      {/* CONFIRMACION PARA ELIMINAR */}

      <HotelConfirm
        visible={cargoEliminar !== null}
        onClose={() => setCargoEliminar(null)}
        onConfirm={eliminarCargo}
        loading={eliminando}
        title="Eliminar cargo"
        message={`¿Seguro que deseas eliminar el cargo "${cargoEliminar?.Nombre_Cargo ?? ''}"?`}
        confirmText="Eliminar"
        cancelText="Cancelar"
        color="danger"
        icon={cilTrash}
        confirmIcon={cilTrash}
      >
        Esta acción no se puede deshacer.
      </HotelConfirm>

      {/* RESULTADO DEL DELETE */}

      <HotelResultModal resultado={resultado} onClose={() => setResultado(null)} />
    </>
  )
}

export default Cargo
