import React, { useEffect, useState } from 'react'
import { CRow, CCol } from '@coreui/react'

import { cilRestaurant, cilTrash } from '@coreui/icons'

import {
  HotelPageHeader,
  HotelCard,
  HotelSelect,
  HotelConfirm,
  HotelResultModal,
  HotelAlert,
  HotelLoader,
} from '../../components/hotel'
import {
  AddServiceForm,
  ServiceConsumptionTable,
  ServiceConsumptionSummary,
} from '../../components/hotel/consumos'

import {
  getEstanciasActivas,
  getCategoriasServicios,
  getServiciosAdicionales,
  getConsumosEstancia,
  postConsumo,
  deleteConsumo,
} from '../../service/api'
import { obtenerSesion } from '../../service/sesion'

const formatearFechaHora = (fecha) =>
  new Date(fecha).toLocaleString('es-HN', { dateStyle: 'short', timeStyle: 'short' })

const Consumos = () => {
  const [estancias, setEstancias] = useState([])
  const [categorias, setCategorias] = useState([])
  const [servicios, setServicios] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  // ESTANCIA ELEGIDA Y SUS CONSUMOS
  const [idEstancia, setIdEstancia] = useState('')
  const [consumos, setConsumos] = useState([])
  const [cargandoConsumos, setCargandoConsumos] = useState(false)
  const [guardando, setGuardando] = useState(false)

  // ELIMINAR: consumo seleccionado (null = confirmacion cerrada)
  const [consumoEliminar, setConsumoEliminar] = useState(null)
  const [eliminando, setEliminando] = useState(false)

  // RESULTADO: null = sin mostrar, { ok, mensaje } = mostrar modal
  const [resultado, setResultado] = useState(null)

  // OBTENER ESTANCIAS ACTIVAS Y CATALOGO DE SERVICIOS

  useEffect(() => {
    Promise.all([getEstanciasActivas(), getCategoriasServicios(), getServiciosAdicionales()])
      .then(([resEstancias, resCategorias, resServicios]) => {
        const fallida = [resEstancias, resCategorias, resServicios].find((res) => !res.ok)
        if (fallida) {
          setError(fallida.mensaje)
          return
        }
        setEstancias(resEstancias.datos)
        setCategorias(resCategorias.datos)
        setServicios(resServicios.datos)
      })
      .catch(() => setError('No fue posible conectar con el servidor.'))
      .finally(() => setCargando(false))
  }, [])

  // OBTENER LOS CONSUMOS DE LA ESTANCIA ELEGIDA

  const cargarConsumos = (id) => {
    setCargandoConsumos(true)

    getConsumosEstancia(id)
      .then((res) => {
        if (!res.ok) {
          setResultado({ ok: false, mensaje: res.mensaje })
          return
        }
        setConsumos(res.datos)
      })
      .catch(() => setResultado({ ok: false, mensaje: 'No fue posible conectar con el servidor.' }))
      .finally(() => setCargandoConsumos(false))
  }

  const elegirEstancia = (e) => {
    setIdEstancia(e.target.value)
    setConsumos([])
    if (e.target.value) cargarConsumos(e.target.value)
  }

  // REGISTRAR CONSUMO

  const registrarConsumo = (consumo) => {
    const sesion = obtenerSesion()

    if (!sesion) {
      setResultado({ ok: false, mensaje: 'Inicie sesión para registrar consumos.' })
      return
    }

    setGuardando(true)

    postConsumo({
      ID_Estancia: Number(idEstancia),
      ID_Servicio_Adicional: consumo.servicioId,
      ID_Empleado: sesion.id_empleado,
      Cantidad_Consumo: consumo.cantidad,
    })
      .then((res) => {
        setResultado({
          ok: Boolean(res.ok),
          mensaje: res.mensaje || (res.ok ? 'Consumo registrado.' : 'No fue posible guardar.'),
        })
        if (res.ok) cargarConsumos(idEstancia)
      })
      .catch(() => setResultado({ ok: false, mensaje: 'No fue posible conectar con el servidor.' }))
      .finally(() => setGuardando(false))
  }

  // ELIMINAR CONSUMO PENDIENTE

  const eliminarConsumo = () => {
    setEliminando(true)

    deleteConsumo(consumoEliminar.id)
      .then((res) => {
        setResultado({
          ok: Boolean(res.ok),
          mensaje: res.mensaje || (res.ok ? 'Consumo eliminado.' : 'No fue posible eliminar.'),
        })
        if (res.ok) cargarConsumos(idEstancia)
      })
      .catch(() => setResultado({ ok: false, mensaje: 'No fue posible conectar con el servidor.' }))
      .finally(() => {
        setEliminando(false)
        setConsumoEliminar(null)
      })
  }

  // DATOS CON EL FORMATO QUE USAN LOS COMPONENTES DE CONSUMOS

  const categoriasSelect = categorias.map((c) => ({
    id: c.ID_Categoria_Servicio,
    nombre: c.Nombre_Categoria,
    estado: c.Estado,
  }))

  const catalogo = servicios.map((s) => ({
    id: s.ID_Servicio_Adicional,
    nombre: `${s.Nombre_servicio} (${s.Codigo_Servicio})`,
    precio: s.Precio_Unitario,
    categoriaId: s.ID_Categoria,
    estado: categorias.find((c) => c.ID_Categoria_Servicio === s.ID_Categoria)?.Estado ?? 0,
  }))

  const filasConsumos = consumos.map((c) => ({
    id: c.ID_Consumo,
    nombre: `${c.Nombre_servicio} · ${c.Nombre_Categoria}`,
    fecha: formatearFechaHora(c.Fecha_Consumo),
    cantidad: c.Cantidad_Consumo,
    precioUnitario: c.Precio_Unitario,
    total: c.Total_Consumo,
    estado: c.Estado,
  }))

  const estancia = estancias.find((e) => e.ID_Estancia === Number(idEstancia))

  return (
    <>
      {/* ENCABEZADO PRINCIPAL */}

      <HotelPageHeader
        title="Consumos a la habitación"
        description="Cargue pedidos de restaurante, minibar o lavandería al folio de la habitación."
        icon={cilRestaurant}
      />

      {/* MENSAJE DE ERROR */}

      {error && (
        <HotelAlert color="danger" title="Error de conexión" className="mb-4">
          {error}
        </HotelAlert>
      )}

      {/* INDICADOR DE CARGA */}

      {cargando ? (
        <HotelLoader message="Cargando habitaciones ocupadas..." />
      ) : (
        !error && (
          <>
            {/* HABITACION OCUPADA */}

            <HotelCard title="Habitación ocupada" className="mb-4">
              <HotelSelect label="Estancia activa" value={idEstancia} onChange={elegirEstancia}>
                <option value="">Seleccione la habitación</option>

                {estancias.map((e) => (
                  <option key={e.ID_Estancia} value={e.ID_Estancia}>
                    Habitación {e.Numero_Habitacion} — {e.Cliente} ({e.Codigo_Reservacion})
                  </option>
                ))}
              </HotelSelect>

              {estancias.length === 0 && (
                <HotelAlert color="info" className="mt-3 mb-0">
                  No hay habitaciones ocupadas en este momento.
                </HotelAlert>
              )}
            </HotelCard>

            {estancia && (
              <CRow className="g-4 mb-4">
                {/* AGREGAR CONSUMO Y RESUMEN */}

                <CCol lg={5}>
                  <div className="d-grid gap-4">
                    <AddServiceForm
                      estancia={{ id: estancia.ID_Estancia, fechaSalida: estancia.Fecha_Salida }}
                      categorias={categoriasSelect}
                      servicios={catalogo}
                      loading={guardando}
                      onSubmit={registrarConsumo}
                    />

                    <ServiceConsumptionSummary consumos={filasConsumos} />
                  </div>
                </CCol>

                {/* CONSUMOS DE LA ESTANCIA */}

                <CCol lg={7}>
                  <HotelCard
                    title={`Folio de la habitación ${estancia.Numero_Habitacion}`}
                    subtitle={estancia.Cliente}
                  >
                    {cargandoConsumos ? (
                      <HotelLoader message="Cargando consumos..." />
                    ) : (
                      <ServiceConsumptionTable
                        consumos={filasConsumos}
                        onDelete={setConsumoEliminar}
                      />
                    )}
                  </HotelCard>
                </CCol>
              </CRow>
            )}
          </>
        )
      )}

      {/* CONFIRMACION PARA ELIMINAR */}

      <HotelConfirm
        visible={consumoEliminar !== null}
        onClose={() => setConsumoEliminar(null)}
        onConfirm={eliminarConsumo}
        loading={eliminando}
        title="Eliminar consumo"
        message={`¿Seguro que deseas eliminar "${consumoEliminar?.nombre ?? ''}"?`}
        confirmText="Eliminar"
        cancelText="Cancelar"
        color="danger"
        icon={cilTrash}
        confirmIcon={cilTrash}
      >
        Solo se pueden eliminar consumos pendientes de facturar.
      </HotelConfirm>

      {/* RESULTADO */}

      <HotelResultModal resultado={resultado} onClose={() => setResultado(null)} />
    </>
  )
}

export default Consumos
