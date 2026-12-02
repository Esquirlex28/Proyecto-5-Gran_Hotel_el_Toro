import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CRow, CCol } from '@coreui/react'
import CIcon from '@coreui/icons-react'

import {
  cilSpeedometer,
  cilBed,
  cilTags,
  cilBuilding,
  cilFlagAlt,
  cilStar,
  cilGlobeAlt,
  cilPeople,
  cilContact,
  cilBriefcase,
  cilArrowRight,
  cilMoney,
} from '@coreui/icons'

import {
  HotelPageHeader,
  HotelCard,
  HotelButton,
  HotelStatCard,
  HotelAlert,
  HotelLoader,
  HotelSelect,
  HotelTable,
} from '../../components/hotel'

import { getOcupacionMensual, getIngresosMensuales, getHabitacionesEstado } from '../../service/api'

const formatearPrecio = (precio) =>
  new Intl.NumberFormat('es-HN', { style: 'currency', currency: 'HNL' }).format(Number(precio))

const nombreMes = (mes) =>
  new Date(`${mes}-01T00:00:00`).toLocaleDateString('es-HN', { month: 'long', year: 'numeric' })

// ULTIMOS 12 MESES EN FORMATO AAAA-MM (el primero es el mes actual)

const ultimosMeses = Array.from({ length: 12 }, (_, i) => {
  const fecha = new Date()
  fecha.setDate(1)
  fecha.setMonth(fecha.getMonth() - i)
  return `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}`
})

const diasDelMes = (mes) => {
  const [anio, numeroMes] = mes.split('-').map(Number)
  return new Date(anio, numeroMes, 0).getDate()
}

// MODULOS DEL SISTEMA (en el mismo orden y con los mismos iconos que el menu lateral)

const modulosHotel = [
  {
    titulo: 'Habitaciones',
    descripcion: 'Consulte, cree, modifique y administre las habitaciones del hotel.',
    icono: cilBed,
    ruta: '/panel/habitaciones',
  },
  {
    titulo: 'Tipos de habitación',
    descripcion: 'Categorías de habitaciones, capacidad, tarifa base y comodidades.',
    icono: cilTags,
    ruta: '/panel/tipohabitacion',
  },
  {
    titulo: 'Pisos',
    descripcion: 'Pisos del hotel, su capacidad de habitaciones y observaciones.',
    icono: cilBuilding,
    ruta: '/panel/pisos',
  },
  {
    titulo: 'Estados de habitación',
    descripcion: 'Estados en los que puede estar una habitación (disponible, ocupada...).',
    icono: cilFlagAlt,
    ruta: '/panel/estadoshabitacion',
  },
  {
    titulo: 'Comodidades',
    descripcion: 'Catálogo de comodidades que se asignan a los tipos de habitación.',
    icono: cilStar,
    ruta: '/panel/comodidades',
  },
]

const modulosPersonas = [
  {
    titulo: 'Países',
    descripcion: 'Países y nacionalidades que se asignan a los clientes.',
    icono: cilGlobeAlt,
    ruta: '/panel/paises',
  },
  {
    titulo: 'Clientes',
    descripcion: 'Huéspedes del hotel con su documento, contacto y país.',
    icono: cilPeople,
    ruta: '/panel/clientes',
  },
  {
    titulo: 'Empleados',
    descripcion: 'Personal del hotel, su cargo, salario y usuario de acceso.',
    icono: cilContact,
    ruta: '/panel/empleados',
  },
  {
    titulo: 'Cargos',
    descripcion: 'Puestos de trabajo de los empleados y su salario base.',
    icono: cilBriefcase,
    ruta: '/panel/cargos',
  },
]

const Dashboard = () => {
  const navigate = useNavigate()

  const [ocupacion, setOcupacion] = useState([])
  const [ingresos, setIngresos] = useState([])
  const [habitaciones, setHabitaciones] = useState([])
  const [mesOcupacion, setMesOcupacion] = useState(ultimosMeses[0])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  // OBTENER ESTADISTICAS DESDE EL BACKEND

  useEffect(() => {
    Promise.all([getIngresosMensuales(), getHabitacionesEstado()])
      .then(([resIngresos, resHabitaciones]) => {
        const fallida = [resIngresos, resHabitaciones].find((res) => !res.ok)
        if (fallida) {
          setError(fallida.mensaje)
          return
        }
        setIngresos(resIngresos.datos)
        setHabitaciones(resHabitaciones.datos)
      })
      .catch(() => setError('No fue posible conectar con el servidor.'))
      .finally(() => setCargando(false))
  }, [])

  // OBTENER LA OCUPACION DEL MES SELECCIONADO

  useEffect(() => {
    const [anio, mes] = mesOcupacion.split('-')
    getOcupacionMensual(anio, Number(mes))
      .then((res) => {
        if (!res.ok) {
          setError(res.mensaje)
          return
        }
        setOcupacion(res.datos)
      })
      .catch(() => setError('No fue posible conectar con el servidor.'))
  }, [mesOcupacion])

  // INDICADORES DEL ULTIMO MES FACTURADO Y OCUPACION ACTUAL

  const ultimoMes = ingresos.at(-1)
  const ocupadas = habitaciones.filter((h) => h.Nombre_Estado === 'Ocupada').length
  const porcentajeActual = habitaciones.length ? (ocupadas * 100) / habitaciones.length : 0

  // COLUMNAS DE LA TABLA DE OCUPACION POR TIPO

  const columnasOcupacion = [
    { key: 'Nombre_Tipo', label: 'Tipo', render: (o) => <strong>{o.Nombre_Tipo}</strong> },
    { key: 'Habitaciones', label: 'Habitaciones' },
    { key: 'Noches_Ocupadas', label: 'Noches ocupadas' },
    {
      key: 'Noches_Disponibles',
      label: 'Noches disponibles',
      render: (o) => o.Habitaciones * diasDelMes(mesOcupacion),
    },
    {
      key: 'Porcentaje_Ocupacion',
      label: 'Ocupación',
      render: (o) => `${Number(o.Porcentaje_Ocupacion).toFixed(2)} %`,
    },
  ]

  // COLUMNAS DE LA COMPARATIVA HOSPEDAJE VS SERVICIOS

  const columnasComparativa = [
    { key: 'Mes', label: 'Mes', render: (i) => <strong>{nombreMes(i.Mes)}</strong> },
    {
      key: 'Ingreso_Hospedaje',
      label: 'Hospedaje',
      render: (i) => formatearPrecio(i.Ingreso_Hospedaje),
    },
    {
      key: 'Ingreso_Servicios',
      label: 'Servicios',
      render: (i) => formatearPrecio(i.Ingreso_Servicios),
    },
  ]

  // COLUMNAS DE LA TABLA DE INGRESOS

  const columnasIngresos = [
    { key: 'Mes', label: 'Mes', render: (i) => <strong>{nombreMes(i.Mes)}</strong> },
    { key: 'Facturas', label: 'Facturas' },
    { key: 'Noches_Vendidas', label: 'Noches' },
    {
      key: 'Ingreso_Hospedaje',
      label: 'Hospedaje',
      render: (i) => formatearPrecio(i.Ingreso_Hospedaje),
    },
    {
      key: 'Ingreso_Servicios',
      label: 'Servicios',
      render: (i) => formatearPrecio(i.Ingreso_Servicios),
    },
    { key: 'ISV', label: 'ISV', render: (i) => formatearPrecio(i.ISV) },
    {
      key: 'Impuesto_Turismo',
      label: 'Turismo 4%',
      render: (i) => formatearPrecio(i.Impuesto_Turismo),
    },
    {
      key: 'Total_Facturado',
      label: 'Total facturado',
      render: (i) => formatearPrecio(i.Total_Facturado),
    },
  ]

  // TARJETA DE UN MODULO (se usa para todos los modulos de las listas de arriba)

  const tarjetaModulo = (modulo) => (
    <CCol key={modulo.ruta} md={6} lg={4}>
      <HotelCard
        title={modulo.titulo}
        icon={<CIcon icon={modulo.icono} size="xl" />}
        className="h-100"
        hoverable
        footer={
          <HotelButton
            color="primary"
            icon={cilArrowRight}
            className="w-100"
            onClick={() => navigate(modulo.ruta)}
          >
            Gestionar
          </HotelButton>
        }
      >
        <p className="mb-0">{modulo.descripcion}</p>
      </HotelCard>
    </CCol>
  )

  return (
    <>
      {/* ENCABEZADO PRINCIPAL */}

      <HotelPageHeader
        title="Sistema de Hotel El Toro"
        description="Panel principal de administración del hotel."
        icon={cilSpeedometer}
      />

      {/* TARJETA DE BIENVENIDA */}

      <HotelCard
        title="Bienvenido al Gran Hotel El Toro"
        subtitle="Sistema de gestión hotelera"
        icon={<CIcon icon={cilBuilding} size="xl" />}
        className="mb-4"
      >
        <p className="mb-0">
          Desde este panel podrá administrar las habitaciones y sus catálogos, los clientes, los
          empleados y sus cargos. Seleccione uno de los módulos disponibles para comenzar.
        </p>
      </HotelCard>

      {/* MENSAJE DE ERROR */}

      {error && (
        <HotelAlert color="danger" title="Error de conexión" className="mb-4">
          {error}
        </HotelAlert>
      )}

      {/* ESTADISTICAS DEL HOTEL */}

      {cargando ? (
        <HotelLoader message="Cargando estadísticas..." />
      ) : (
        !error && (
          <>
            <h2 className="h5 mb-3">
              Resumen {ultimoMes ? `de ${nombreMes(ultimoMes.Mes)}` : 'general'}
            </h2>

            {/* TARJETAS DE INDICADORES */}

            <CRow className="g-4 mb-4">
              <CCol sm={6} lg={4}>
                <HotelStatCard
                  title="Ocupación actual"
                  value={`${porcentajeActual.toFixed(1)} %`}
                  icon={cilBed}
                  color="primary"
                  description={`${ocupadas} de ${habitaciones.length} habitaciones ocupadas`}
                />
              </CCol>

              <CCol sm={6} lg={4}>
                <HotelStatCard
                  title="Ingreso por hospedaje"
                  value={ultimoMes ? formatearPrecio(ultimoMes.Ingreso_Hospedaje) : '—'}
                  icon={cilBuilding}
                  color="success"
                  description={ultimoMes ? `${ultimoMes.Noches_Vendidas} noches vendidas` : ''}
                />
              </CCol>

              <CCol sm={6} lg={4}>
                <HotelStatCard
                  title="Ingreso por servicios"
                  value={ultimoMes ? formatearPrecio(ultimoMes.Ingreso_Servicios) : '—'}
                  icon={cilMoney}
                  color="warning"
                  description="Consumos complementarios facturados"
                />
              </CCol>
            </CRow>

            <CRow className="g-4 mb-4">
              {/* OCUPACION MENSUAL POR TIPO DE HABITACION */}

              <CCol lg={6}>
                <HotelCard
                  title="Ocupación mensual por tipo"
                  subtitle="Noches ocupadas sobre noches disponibles del mes"
                  className="h-100"
                >
                  <HotelSelect
                    label="Mes"
                    value={mesOcupacion}
                    onChange={(e) => setMesOcupacion(e.target.value)}
                  >
                    {ultimosMeses.map((mes) => (
                      <option key={mes} value={mes}>
                        {nombreMes(mes)}
                      </option>
                    ))}
                  </HotelSelect>

                  <div className="mt-3">
                    <HotelTable
                      columns={columnasOcupacion}
                      data={ocupacion}
                      rowKey="Nombre_Tipo"
                      emptyMessage="No hay tipos de habitación registrados."
                    />
                  </div>
                </HotelCard>
              </CCol>

              {/* HOSPEDAJE VS SERVICIOS */}

              <CCol lg={6}>
                <HotelCard
                  title="Hospedaje vs. servicios"
                  subtitle="Ingreso neto facturado por mes, sin impuestos"
                  className="h-100"
                >
                  <HotelTable
                    columns={columnasComparativa}
                    data={ingresos}
                    rowKey="Mes"
                    emptyMessage="Todavía no hay facturas emitidas."
                  />
                </HotelCard>
              </CCol>
            </CRow>

            {/* TABLA DE INGRESOS MENSUALES */}

            <HotelCard
              title="Ingresos mensuales"
              subtitle="Detalle de facturación por mes, con impuestos"
              className="mb-4"
            >
              <HotelTable
                columns={columnasIngresos}
                data={ingresos}
                rowKey="Mes"
                emptyMessage="Todavía no hay facturas emitidas."
              />
            </HotelCard>
          </>
        )
      )}

      {/* MODULOS DEL HOTEL */}

      <h2 className="h5 mb-3">Gestión del hotel</h2>

      <CRow className="g-4 mb-4">{modulosHotel.map(tarjetaModulo)}</CRow>

      {/* MODULOS DE PERSONAS */}

      <h2 className="h5 mb-3">Usuarios y cuentas</h2>

      <CRow className="g-4 mb-4">{modulosPersonas.map(tarjetaModulo)}</CRow>
    </>
  )
}

export default Dashboard
