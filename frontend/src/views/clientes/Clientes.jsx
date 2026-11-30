import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import CIcon from '@coreui/icons-react'
import {
  cilPlus,
  cilPeople,
  cilUser,
  cilEnvelopeClosed,
  cilPhone,
  cilGlobeAlt,
  cilPencil,
  cilTrash,
} from '@coreui/icons'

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
  HotelPagination,
} from '../../components/hotel'

import { getClientes, deleteCliente } from '../../service/api'

// Cantidad de clientes por pagina
const CLIENTES_POR_PAGINA = 10

// NOMBRE COMPLETO: se juntan los nombres que existan (el segundo nombre/apellido puede venir NULL)

const nombreCompleto = (c) =>
  [c.Primer_Nombre, c.Segundo_Nombre, c.Primer_Apellido, c.Segundo_Apellido]
    .filter(Boolean)
    .join(' ')

// DOCUMENTO: el cliente tiene DNI o Pasaporte

const documento = (c) => (c.DNI ? `DNI: ${c.DNI}` : `Pasaporte: ${c.Pasaporte}`)

// FECHA: la base devuelve "1985-03-12T06:00:00.000Z", solo se muestra "1985-03-12"

const formatearFecha = (fecha) => (fecha ? String(fecha).slice(0, 10) : '—')

const Clientes = () => {
  const navigate = useNavigate()

  const [clientes, setClientes] = useState([])
  const [busqueda, setBusqueda] = useState('')
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  // PAGINACION
  const [pagina, setPagina] = useState(1)

  // ELIMINAR: cliente seleccionado (null = confirmacion cerrada)
  const [clienteEliminar, setClienteEliminar] = useState(null)
  const [eliminando, setEliminando] = useState(false)

  // RESULTADO DEL DELETE: null = sin mostrar, { ok, mensaje } = mostrar modal
  const [resultado, setResultado] = useState(null)

  // OBTENER CLIENTES DESDE EL BACKEND

  const cargarClientes = () => {
    getClientes()
      .then((res) => {
        if (!res.ok) {
          setError(res.mensaje)
          return
        }
        setClientes(res.datos)
      })
      .catch(() => setError('No fue posible conectar con el servidor.'))
      .finally(() => setCargando(false))
  }

  useEffect(() => {
    cargarClientes()
  }, [])

  // ELIMINAR CLIENTE

  const eliminarCliente = () => {
    setEliminando(true)

    deleteCliente(clienteEliminar.ID_Huesped)
      // El backend responde { ok, mensaje } tanto si sale bien como si falla
      .then((res) => {
        setResultado({
          ok: Boolean(res.ok),
          mensaje: res.mensaje || (res.ok ? 'Cliente eliminado.' : 'No fue posible eliminar.'),
        })

        // Si se elimino, se vuelve a pedir la lista para que ya no aparezca
        // (y se vuelve a la pagina 1 por si la pagina actual quedo vacia)
        if (res.ok) {
          cargarClientes()
          setPagina(1)
        }
      })
      .catch(() => setResultado({ ok: false, mensaje: 'No fue posible conectar con el servidor.' }))
      .finally(() => {
        setEliminando(false)
        setClienteEliminar(null)
      })
  }

  // BUSCADOR DE CLIENTES

  const clientesFiltrados = clientes.filter((c) =>
    [nombreCompleto(c), c.DNI, c.Pasaporte, c.Correo, c.Telefono, c.Nombre_Pais]
      .map((valor) => String(valor ?? ''))
      .join(' ')
      .toLowerCase()
      .includes(busqueda.trim().toLowerCase()),
  )

  // PAGINACION: solo se muestran los clientes de la pagina actual

  const clientesPagina = clientesFiltrados.slice(
    (pagina - 1) * CLIENTES_POR_PAGINA,
    pagina * CLIENTES_POR_PAGINA,
  )

  // COLUMNAS DE LA TABLA

  const columns = [
    {
      key: 'Nombre',
      label: 'Cliente',
      render: (c) => (
        <>
          <div>
            <CIcon icon={cilUser} className="me-2 text-body-secondary" />
            <strong>{nombreCompleto(c)}</strong>
          </div>
          <small className="text-body-secondary">{documento(c)}</small>
        </>
      ),
    },
    {
      key: 'Contacto',
      label: 'Contacto',
      render: (c) => (
        <>
          <div>
            <CIcon icon={cilEnvelopeClosed} className="me-2 text-body-secondary" />
            {c.Correo}
          </div>
          <div>
            <CIcon icon={cilPhone} className="me-2 text-body-secondary" />
            {c.Telefono}
          </div>
        </>
      ),
    },
    {
      key: 'Nombre_Pais',
      label: 'País',
      render: (c) => (
        <>
          <CIcon icon={cilGlobeAlt} className="me-2 text-body-secondary" />
          {c.Nombre_Pais}
        </>
      ),
    },
    {
      key: 'FechaNacimiento',
      label: 'Fecha de nacimiento',
      render: (c) => formatearFecha(c.FechaNacimiento),
    },
    {
      key: 'Sexo',
      label: 'Sexo',
      render: (c) => (Number(c.Sexo) === 1 ? 'Masculino' : 'Femenino'),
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
            onClick={() => navigate(`/panel/clientes/${c.ID_Huesped}/editar`)}
          >
            Modificar
          </HotelButton>

          <HotelButton
            color="danger"
            size="sm"
            variant="outline"
            icon={cilTrash}
            onClick={() => setClienteEliminar(c)}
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
        title="CRUD de los clientes"
        description="Aquí encontrarás todos los clientes (huéspedes) del hotel para poder gestionarlos."
        icon={cilPeople}
        actions={
          <HotelButton
            color="primary"
            variant="outline"
            icon={cilPlus}
            onClick={() => navigate('/panel/clientes/form')}
          >
            Crear cliente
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

      <HotelCard title="Clientes" subtitle="Huéspedes registrados en el hotel" className="mb-4">
        <div className="mb-4">
          <HotelSearch
            value={busqueda}
            placeholder="Buscar por nombre, documento, correo, teléfono o país..."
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
          <HotelLoader message="Cargando clientes..." />
        ) : (
          !error && (
            <>
              <HotelTable
                columns={columns}
                data={clientesPagina}
                rowKey="ID_Huesped"
                emptyMessage={
                  busqueda.trim() ? 'No se encontraron clientes.' : 'No hay clientes registrados.'
                }
              />

              {/* PAGINACION (ya muestra "Mostrando X - Y de N registros") */}

              {clientesFiltrados.length > 0 && (
                <HotelPagination
                  currentPage={pagina}
                  totalItems={clientesFiltrados.length}
                  pageSize={CLIENTES_POR_PAGINA}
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
        visible={clienteEliminar !== null}
        onClose={() => setClienteEliminar(null)}
        onConfirm={eliminarCliente}
        loading={eliminando}
        title="Eliminar cliente"
        message={`¿Seguro que deseas eliminar al cliente "${clienteEliminar ? nombreCompleto(clienteEliminar) : ''}"?`}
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

export default Clientes
