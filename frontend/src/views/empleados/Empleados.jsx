import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import CIcon from '@coreui/icons-react'
import {
  cilPlus,
  cilContact,
  cilUser,
  cilEnvelopeClosed,
  cilPhone,
  cilBriefcase,
  cilPencil,
  cilTrash,
} from '@coreui/icons'

import {
  HotelPageHeader,
  HotelButton,
  HotelCard,
  HotelTable,
  HotelSearch,
  HotelBadge,
  HotelConfirm,
  HotelResultModal,
  HotelAlert,
  HotelLoader,
  HotelPagination,
} from '../../components/hotel'

import { getEmpleados, deleteEmpleado } from '../../service/api'

// Cantidad de empleados por pagina
const EMPLEADOS_POR_PAGINA = 10

// NOMBRE COMPLETO: se juntan los nombres que existan (el segundo nombre/apellido puede venir NULL)

const nombreCompleto = (e) =>
  [e.Primer_Nombre, e.Segundo_Nombre, e.Primer_Apellido, e.Segundo_Apellido]
    .filter(Boolean)
    .join(' ')

const Empleados = () => {
  const navigate = useNavigate()

  const [empleados, setEmpleados] = useState([])
  const [busqueda, setBusqueda] = useState('')
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  // PAGINACION
  const [pagina, setPagina] = useState(1)

  // ELIMINAR: empleado seleccionado (null = confirmacion cerrada)
  const [empleadoEliminar, setEmpleadoEliminar] = useState(null)
  const [eliminando, setEliminando] = useState(false)

  // RESULTADO DEL DELETE: null = sin mostrar, { ok, mensaje } = mostrar modal
  const [resultado, setResultado] = useState(null)

  // OBTENER EMPLEADOS DESDE EL BACKEND

  const cargarEmpleados = () => {
    getEmpleados()
      .then((res) => {
        if (!res.ok) {
          setError(res.mensaje)
          return
        }
        setEmpleados(res.datos)
      })
      .catch(() => setError('No fue posible conectar con el servidor.'))
      .finally(() => setCargando(false))
  }

  useEffect(() => {
    cargarEmpleados()
  }, [])

  // ELIMINAR EMPLEADO

  const eliminarEmpleado = () => {
    setEliminando(true)

    deleteEmpleado(empleadoEliminar.ID_Empleado)
      // El backend responde { ok, mensaje } tanto si sale bien como si falla
      .then((res) => {
        setResultado({
          ok: Boolean(res.ok),
          mensaje: res.mensaje || (res.ok ? 'Empleado eliminado.' : 'No fue posible eliminar.'),
        })

        // Si se elimino, se vuelve a pedir la lista para que ya no aparezca
        // (y se vuelve a la pagina 1 por si la pagina actual quedo vacia)
        if (res.ok) {
          cargarEmpleados()
          setPagina(1)
        }
      })
      .catch(() => setResultado({ ok: false, mensaje: 'No fue posible conectar con el servidor.' }))
      .finally(() => {
        setEliminando(false)
        setEmpleadoEliminar(null)
      })
  }

  // BUSCADOR DE EMPLEADOS

  const empleadosFiltrados = empleados.filter((e) =>
    [nombreCompleto(e), e.DNI, e.Correo, e.Telefono, e.Nombre_Cargo, e.Usuario]
      .map((valor) => String(valor ?? ''))
      .join(' ')
      .toLowerCase()
      .includes(busqueda.trim().toLowerCase()),
  )

  // PAGINACION: solo se muestran los empleados de la pagina actual

  const empleadosPagina = empleadosFiltrados.slice(
    (pagina - 1) * EMPLEADOS_POR_PAGINA,
    pagina * EMPLEADOS_POR_PAGINA,
  )

  // COLUMNAS DE LA TABLA

  const columns = [
    {
      key: 'Nombre',
      label: 'Empleado',
      render: (e) => (
        <>
          <div>
            <CIcon icon={cilUser} className="me-2 text-body-secondary" />
            <strong>{nombreCompleto(e)}</strong>
          </div>
          <small className="text-body-secondary">DNI: {e.DNI}</small>
        </>
      ),
    },
    {
      key: 'Contacto',
      label: 'Contacto',
      render: (e) => (
        <>
          <div>
            <CIcon icon={cilEnvelopeClosed} className="me-2 text-body-secondary" />
            {e.Correo}
          </div>
          <div>
            <CIcon icon={cilPhone} className="me-2 text-body-secondary" />
            {e.Telefono}
          </div>
        </>
      ),
    },
    {
      key: 'Nombre_Cargo',
      label: 'Cargo',
      render: (e) => (
        <>
          <div>
            <CIcon icon={cilBriefcase} className="me-2 text-body-secondary" />
            {e.Nombre_Cargo}
          </div>
          <small className="text-body-secondary">L {Number(e.Salario).toFixed(2)}</small>
        </>
      ),
    },
    {
      key: 'Usuario',
      label: 'Usuario',
      render: (e) =>
        e.Usuario ? (
          <strong>{e.Usuario}</strong>
        ) : (
          <span className="text-body-secondary">Sin usuario</span>
        ),
    },
    {
      key: 'Estado',
      label: 'Estado',
      render: (e) => (
        <HotelBadge color={Number(e.Estado) === 1 ? 'success' : 'secondary'}>
          {Number(e.Estado) === 1 ? 'Activo' : 'Inactivo'}
        </HotelBadge>
      ),
    },
    {
      key: 'acciones',
      label: 'Acciones',
      className: 'text-center',
      render: (e) => (
        <div className="d-flex flex-wrap justify-content-center gap-2">
          <HotelButton
            color="primary"
            size="sm"
            variant="outline"
            icon={cilPencil}
            onClick={() => navigate(`/panel/empleados/${e.ID_Empleado}/editar`)}
          >
            Modificar
          </HotelButton>

          <HotelButton
            color="danger"
            size="sm"
            variant="outline"
            icon={cilTrash}
            onClick={() => setEmpleadoEliminar(e)}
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
        title="CRUD de los empleados"
        description="Aquí encontrarás todos los empleados del hotel para poder gestionarlos."
        icon={cilContact}
        actions={
          <HotelButton
            color="primary"
            variant="outline"
            icon={cilPlus}
            onClick={() => navigate('/panel/empleados/form')}
          >
            Crear empleado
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

      <HotelCard title="Empleados" subtitle="Personal del hotel y su usuario" className="mb-4">
        <div className="mb-4">
          <HotelSearch
            value={busqueda}
            placeholder="Buscar por nombre, DNI, correo, cargo o usuario..."
            disabled={cargando || Boolean(error)}
            onChange={(e) => {
              setBusqueda(e.target.value)
              setPagina(1)
            }}
            onClear={() => {
              setBusqueda('')
              setPagina(1)
            }}
          />
        </div>

        {/* INDICADOR DE CARGA */}

        {cargando ? (
          <HotelLoader message="Cargando empleados..." />
        ) : (
          !error && (
            <>
              <HotelTable
                columns={columns}
                data={empleadosPagina}
                rowKey="ID_Empleado"
                emptyMessage={
                  busqueda.trim() ? 'No se encontraron empleados.' : 'No hay empleados registrados.'
                }
              />

              {/* PAGINACION (ya muestra "Mostrando X - Y de N registros") */}

              {empleadosFiltrados.length > 0 && (
                <HotelPagination
                  currentPage={pagina}
                  totalItems={empleadosFiltrados.length}
                  pageSize={EMPLEADOS_POR_PAGINA}
                  onPageChange={setPagina}
                  className="mt-3"
                />
              )}
            </>
          )
        )}
      </HotelCard>

      {/* CONFIRMACION PARA ELIMINAR */}

      <HotelConfirm
        visible={empleadoEliminar !== null}
        onClose={() => setEmpleadoEliminar(null)}
        onConfirm={eliminarEmpleado}
        loading={eliminando}
        title="Eliminar empleado"
        message={`¿Seguro que deseas eliminar al empleado "${empleadoEliminar ? nombreCompleto(empleadoEliminar) : ''}"?`}
        confirmText="Eliminar"
        cancelText="Cancelar"
        color="danger"
        icon={cilTrash}
        confirmIcon={cilTrash}
      >
        Esta acción no se puede deshacer. Si el empleado tiene usuario o registros, no se podrá
        eliminar: en ese caso desactívelo desde Modificar.
      </HotelConfirm>

      {/* RESULTADO DEL DELETE */}

      <HotelResultModal resultado={resultado} onClose={() => setResultado(null)} />
    </>
  )
}

export default Empleados
