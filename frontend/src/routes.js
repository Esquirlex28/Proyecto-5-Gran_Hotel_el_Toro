import React from 'react'

const Dashboard = React.lazy(() => import('./views/dashboard/Dashboard'))
const Habitaciones = React.lazy(() => import('./views/habitaciones/Habitaciones'))
const RackHabitaciones = React.lazy(() => import('./views/rackhabitaciones/RackHab'))
const TableroLimpieza = React.lazy(() => import('./views/limpieza/TableroLimpieza'))
const DetallesHabitacion = React.lazy(() => import('./views/habitaciones/DetallesHabitacion'))
const FormHabitacion = React.lazy(() => import('./views/habitaciones/FormHabitacion'))
const TipoHabitacion = React.lazy(() => import('./views/tipoHabitacion/TipoHabitacion'))
const FormTipoHabitacion = React.lazy(() => import('./views/tipoHabitacion/FormTipoHabitacion'))
const Pisos = React.lazy(() => import('./views/pisos/Pisos'))
const FormPiso = React.lazy(() => import('./views/pisos/FormPiso'))
const Paises = React.lazy(() => import('./views/paises/Paises'))
const FormPais = React.lazy(() => import('./views/paises/FormPais'))
const Clientes = React.lazy(() => import('./views/clientes/Clientes'))
const FormClientes = React.lazy(() => import('./views/clientes/FormClientes'))
const Empleados = React.lazy(() => import('./views/empleados/Empleados'))
const FormEmpleados = React.lazy(() => import('./views/empleados/FormEmpleados'))
const Cargo = React.lazy(() => import('./views/cargos/Cargo'))
const FormCargo = React.lazy(() => import('./views/cargos/FormCargo'))
const EstadosHabitacion = React.lazy(() => import('./views/estadosHabitacion/EstadosHabitacion'))
const FormEstadoHabitacion = React.lazy(
  () => import('./views/estadosHabitacion/FormEstadoHabitacion'),
)
const Comodidades = React.lazy(() => import('./views/comodidades/Comodidades'))
const FormComodidad = React.lazy(() => import('./views/comodidades/FormComodidad'))
const Temporadas = React.lazy(() => import('./views/temporadas/Temporadas'))
const FormTemporada = React.lazy(() => import('./views/temporadas/FormTemporada'))
const CorrelativosSar = React.lazy(() => import('./views/correlativosSar/CorrelativosSar'))
const FormCorrelativoSar = React.lazy(() => import('./views/correlativosSar/FormCorrelativoSar'))
const Reservaciones = React.lazy(() => import('./views/reservaciones/Reservaciones'))
const FormReservacion = React.lazy(() => import('./views/reservaciones/FormReservacion'))
const CheckIn = React.lazy(() => import('./views/checkin/CheckIn'))
const CheckOut = React.lazy(() => import('./views/checkout/CheckOut'))
const Consumos = React.lazy(() => import('./views/consumos/Consumos'))
const CategoriasServicios = React.lazy(
  () => import('./views/categoriasServicios/CategoriasServicios'),
)
const FormCategoriaServicio = React.lazy(
  () => import('./views/categoriasServicios/FormCategoriaServicio'),
)
const ServiciosAdicionales = React.lazy(
  () => import('./views/serviciosAdicionales/ServiciosAdicionales'),
)
const FormServicioAdicional = React.lazy(
  () => import('./views/serviciosAdicionales/FormServicioAdicional'),
)
const Facturas = React.lazy(() => import('./views/facturas/Facturas'))
const DetalleFactura = React.lazy(() => import('./views/facturas/DetalleFactura'))
const Pagos = React.lazy(() => import('./views/pagos/Pagos'))
const RegistrarPago = React.lazy(() => import('./views/pagos/RegistrarPago'))

// Catalogo de componentes
const HotelCatalog = React.lazy(() => import('./components/hotel/HotelCatalog'))

const routes = [
  { path: '/panel/dashboard', exact: true, name: 'Inicio' },
  { path: '/panel/dashboard', name: 'Dashboard', element: Dashboard },

  // Habitaciones
  {
    path: '/panel/rackhabitaciones',
    exact: true,
    name: 'Rack de Habitaciones',
    element: RackHabitaciones,
  },
  // Motor de reservas
  { path: '/panel/reservaciones', exact: true, name: 'Reservaciones', element: Reservaciones },
  { path: '/panel/reservaciones/form', exact: true, name: 'Nueva', element: FormReservacion },

  // Recepcion y check-in
  { path: '/panel/checkin', exact: true, name: 'Check-in', element: CheckIn },
  { path: '/panel/checkout', exact: true, name: 'Check-out', element: CheckOut },

  // Gobernanta y limpieza
  { path: '/panel/limpieza', exact: true, name: 'Tablero de Limpieza', element: TableroLimpieza },

  { path: '/panel/habitaciones', exact: true, name: 'Habitaciones', element: Habitaciones },
  { path: '/panel/habitaciones/:id', name: 'Detalles', element: DetallesHabitacion },
  { path: '/panel/habitaciones/form', name: 'Formulario', element: FormHabitacion },
  { path: '/panel/habitaciones/:id/editar', name: 'Editar', element: FormHabitacion },

  // Tipos de habitacion
  {
    path: '/panel/tipohabitacion',
    exact: true,
    name: 'Tipos de Habitacion',
    element: TipoHabitacion,
  },
  { path: '/panel/tipohabitacion/form', name: 'Formulario', element: FormTipoHabitacion },
  { path: '/panel/tipohabitacion/:id/editar', name: 'Editar', element: FormTipoHabitacion },

  // Pisos
  { path: '/panel/pisos', exact: true, name: 'Pisos', element: Pisos },
  { path: '/panel/pisos/form', name: 'Formulario', element: FormPiso },
  { path: '/panel/pisos/:id/editar', name: 'Editar', element: FormPiso },

  // Estados de habitacion
  {
    path: '/panel/estadoshabitacion',
    exact: true,
    name: 'Estados de Habitacion',
    element: EstadosHabitacion,
  },
  { path: '/panel/estadoshabitacion/form', name: 'Formulario', element: FormEstadoHabitacion },
  {
    path: '/panel/estadoshabitacion/:id/editar',
    name: 'Editar',
    element: FormEstadoHabitacion,
  },

  // Comodidades
  { path: '/panel/comodidades', exact: true, name: 'Comodidades', element: Comodidades },
  { path: '/panel/comodidades/form', name: 'Formulario', element: FormComodidad },
  { path: '/panel/comodidades/:id/editar', name: 'Editar', element: FormComodidad },

  // Temporadas altas
  { path: '/panel/temporadas', exact: true, name: 'Temporadas Altas', element: Temporadas },
  { path: '/panel/temporadas/form', name: 'Formulario', element: FormTemporada },
  { path: '/panel/temporadas/:id/editar', name: 'Editar', element: FormTemporada },

  // Paises
  { path: '/panel/paises', exact: true, name: 'Paises', element: Paises },
  { path: '/panel/paises/form', exact: true, name: 'Formulario', element: FormPais },
  { path: '/panel/paises/:id/editar', name: 'Editar', element: FormPais },

  // Clientes
  { path: '/panel/clientes', exact: true, name: 'Clientes', element: Clientes },
  { path: '/panel/clientes/form', exact: true, name: 'Formulario', element: FormClientes },
  { path: '/panel/clientes/:id/editar', name: 'Editar', element: FormClientes },

  // Empleados
  { path: '/panel/empleados', exact: true, name: 'Empleados', element: Empleados },
  { path: '/panel/empleados/form', exact: true, name: 'Formulario', element: FormEmpleados },
  { path: '/panel/empleados/:id/editar', name: 'Editar', element: FormEmpleados },

  // Cargos
  { path: '/panel/cargos', exact: true, name: 'Cargos', element: Cargo },
  { path: '/panel/cargos/form', exact: true, name: 'Formulario', element: FormCargo },
  { path: '/panel/cargos/:id/editar', name: 'Editar', element: FormCargo },

  // Correlativos SAR
  {
    path: '/panel/correlativossar',
    exact: true,
    name: 'Correlativos SAR',
    element: CorrelativosSar,
  },
  {
    path: '/panel/correlativossar/form',
    exact: true,
    name: 'Formulario',
    element: FormCorrelativoSar,
  },
  { path: '/panel/correlativossar/:id/editar', name: 'Editar', element: FormCorrelativoSar },

  // Consumos a la habitacion
  { path: '/panel/consumos', exact: true, name: 'Consumos', element: Consumos },

  // Categorias de servicios
  {
    path: '/panel/categoriasservicios',
    exact: true,
    name: 'Categorias de Servicios',
    element: CategoriasServicios,
  },
  {
    path: '/panel/categoriasservicios/form',
    exact: true,
    name: 'Formulario',
    element: FormCategoriaServicio,
  },
  {
    path: '/panel/categoriasservicios/:id/editar',
    name: 'Editar',
    element: FormCategoriaServicio,
  },

  // Servicios adicionales
  {
    path: '/panel/serviciosadicionales',
    exact: true,
    name: 'Servicios Adicionales',
    element: ServiciosAdicionales,
  },
  {
    path: '/panel/serviciosadicionales/form',
    exact: true,
    name: 'Formulario',
    element: FormServicioAdicional,
  },
  {
    path: '/panel/serviciosadicionales/:id/editar',
    name: 'Editar',
    element: FormServicioAdicional,
  },

  // Facturas
  { path: '/panel/facturas', exact: true, name: 'Facturas', element: Facturas },
  { path: '/panel/facturas/:id', name: 'Detalle', element: DetalleFactura },

  // Pagos
  { path: '/panel/pagos', exact: true, name: 'Pagos', element: Pagos },
  { path: '/panel/pagos/registrar/:idFactura', name: 'Registrar pago', element: RegistrarPago },

  // Ruta temporal para probar los componentes
  { path: '/panel/componentes', name: 'Componentes', element: HotelCatalog },
]

export { routes }
