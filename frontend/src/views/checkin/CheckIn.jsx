import React, { useEffect, useState } from 'react'
import { CRow, CCol } from '@coreui/react'

import { cilDoor } from '@coreui/icons'

import { HotelPageHeader, HotelAlert, HotelLoader, HotelResultModal } from '../../components/hotel'
import {
  CheckInSearch,
  CheckInGuest,
  CheckInRoom,
  CompanionForm,
  CheckInSummary,
} from '../../components/hotel/checkin'

import {
  getReservaciones,
  getEstancias,
  getClientes,
  getHabitaciones,
  patchEstadoHabitacion,
  postCheckIn,
  postAcompanante,
} from '../../service/api'
import { obtenerSesion } from '../../service/sesion'
import { formatearFecha } from '../../utils/formatos'

const CheckIn = () => {
  const [reservaciones, setReservaciones] = useState([])
  const [estancias, setEstancias] = useState([])
  const [clientes, setClientes] = useState([])
  const [habitaciones, setHabitaciones] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  // RESERVACION ELEGIDA Y VERIFICACIONES DEL CHECK-IN
  const [seleccion, setSeleccion] = useState(null)
  const [huespedVerificado, setHuespedVerificado] = useState(false)
  const [habitacionConfirmada, setHabitacionConfirmada] = useState(false)
  const [acompanantes, setAcompanantes] = useState([])
  const [guardando, setGuardando] = useState(false)
  const [liberando, setLiberando] = useState(false)

  // RESULTADO DEL CHECK-IN: null = sin mostrar, { ok, mensaje } = mostrar modal
  const [resultado, setResultado] = useState(null)

  // OBTENER DATOS DESDE EL BACKEND

  const cargarDatos = () => {
    Promise.all([getReservaciones(), getEstancias(), getClientes(), getHabitaciones()])
      .then(([resReservaciones, resEstancias, resClientes, resHabitaciones]) => {
        const fallida = [resReservaciones, resEstancias, resClientes, resHabitaciones].find(
          (res) => !res.ok,
        )
        if (fallida) {
          setError(fallida.mensaje)
          return
        }
        setReservaciones(resReservaciones.datos)
        setEstancias(resEstancias.datos)
        setClientes(resClientes.datos)
        setHabitaciones(resHabitaciones.datos)
      })
      .catch(() => setError('No fue posible conectar con el servidor.'))
      .finally(() => setCargando(false))
  }

  useEffect(() => {
    cargarDatos()
  }, [])

  // HABITACIONES RESERVADAS QUE TODAVIA NO TIENEN CHECK-IN

  // 1 = Confirmada, 2 = En curso
  const estaActiva = (r) => Number(r.Estado) === 1 || Number(r.Estado) === 2

  const yaTieneCheckIn = (r) =>
    estancias.some(
      (e) => e.ID_Reservacion === r.ID_Reservacion && e.ID_Habitacion === r.ID_Habitacion,
    )

  const pendientes = reservaciones
    .filter((r) => estaActiva(r) && !yaTieneCheckIn(r))
    .sort((a, b) => String(a.Fecha_Entrada_Esperada).localeCompare(b.Fecha_Entrada_Esperada))
    .map((r) => ({
      id: `${r.ID_Reservacion}-${r.ID_Habitacion}`,
      codigo: r.Codigo_Reservacion,
      huesped: `${r.Huesped} · entrada ${formatearFecha(r.Fecha_Entrada_Esperada)}`,
      habitacion: r.Numero_Habitacion,
      estado: 1,
      fila: r,
    }))

  const elegirReservacion = (reserva) => {
    setSeleccion(reserva.fila)
    setHuespedVerificado(false)
    setHabitacionConfirmada(false)
    setAcompanantes([])
  }

  // DATOS DEL HUESPED TITULAR Y DE LA HABITACION ELEGIDA

  const cliente = seleccion && clientes.find((c) => c.ID_Huesped === seleccion.ID_Huesped)

  const huesped = cliente && {
    nombre: [
      cliente.Primer_Nombre,
      cliente.Segundo_Nombre,
      cliente.Primer_Apellido,
      cliente.Segundo_Apellido,
    ]
      .filter(Boolean)
      .join(' '),
    dni: cliente.DNI,
    pasaporte: cliente.Pasaporte,
    nacionalidad: cliente.Nacionalidad,
    telefono: cliente.Telefono,
    correo: cliente.Correo,
  }

  const hab = seleccion && habitaciones.find((h) => h.ID_Habitacion === seleccion.ID_Habitacion)

  const habitacion = hab && {
    numero: hab.Numero_Habitacion,
    tipo: hab.Nombre_Tipo,
    capacidad: hab.Capacidad_Maxima,
    vista: hab.Tipo_Vista,
    estado: hab.Nombre_Estado,
    listaParaCheckIn: ['Disponible', 'Reservada'].includes(hab.Nombre_Estado),
    // Hay un huesped hospedado si alguna estancia de esa habitacion sigue abierta (sin fecha de salida)
    conHuesped: estancias.some((e) => e.ID_Habitacion === hab.ID_Habitacion && !e.Fecha_Salida),
  }

  // HABILITAR HABITACION: se pasa a Disponible para poder hacer el check-in de un solo

  const liberarHabitacion = () => {
    setLiberando(true)

    patchEstadoHabitacion(hab.ID_Habitacion, { Nombre_Estado: 'Disponible' })
      .then((res) => {
        setResultado({
          ok: Boolean(res.ok),
          mensaje: res.ok
            ? `La habitación ${hab.Numero_Habitacion} quedó Disponible. Ya puede hacer el check-in.`
            : res.mensaje,
        })
        if (res.ok) cargarDatos()
      })
      .catch(() => setResultado({ ok: false, mensaje: 'No fue posible conectar con el servidor.' }))
      .finally(() => setLiberando(false))
  }

  // CONFIRMAR CHECK-IN Y REGISTRAR ACOMPANANTES

  const confirmarCheckIn = async () => {
    const sesion = obtenerSesion()

    if (!sesion) {
      setResultado({ ok: false, mensaje: 'Inicie sesión para registrar el check-in.' })
      return
    }

    setGuardando(true)

    try {
      const res = await postCheckIn({
        ID_Huesped: seleccion.ID_Huesped,
        ID_Reservacion: seleccion.ID_Reservacion,
        ID_Habitacion: seleccion.ID_Habitacion,
        ID_Empleado: sesion.id_empleado,
      })

      if (!res.ok) {
        setResultado({ ok: false, mensaje: res.mensaje })
        return
      }

      const errores = []

      for (const a of acompanantes) {
        const resAcompanante = await postAcompanante({
          ID_Estancia: res.datos.id,
          DNI: a.dni,
          Pasaporte: a.pasaporte,
          Primer_Nombre: a.primerNombre,
          Segundo_Nombre: a.segundoNombre,
          Primer_Apellido: a.primerApellido,
          Segundo_Apellido: a.segundoApellido,
          FechaNacimiento: a.fechaNacimiento,
          Sexo: a.sexo,
        })

        if (!resAcompanante.ok) {
          errores.push(`${a.primerNombre} ${a.primerApellido}: ${resAcompanante.mensaje}`)
        }
      }

      setResultado(
        errores.length === 0
          ? {
              ok: true,
              mensaje: `${res.mensaje}. Entregue la llave de la habitación ${seleccion.Numero_Habitacion}.`,
            }
          : {
              ok: false,
              mensaje: `El check-in se registró, pero no se guardaron estos acompañantes: ${errores.join('; ')}`,
            },
      )

      setSeleccion(null)
      cargarDatos()
    } catch {
      setResultado({ ok: false, mensaje: 'No fue posible conectar con el servidor.' })
    } finally {
      setGuardando(false)
    }
  }

  return (
    <>
      {/* ENCABEZADO PRINCIPAL */}

      <HotelPageHeader
        title="Registro de huéspedes y check-in"
        description="Busque la reservación, verifique al titular, registre acompañantes y entregue la llave."
        icon={cilDoor}
      />

      {/* MENSAJE DE ERROR */}

      {error && (
        <HotelAlert color="danger" title="Error de conexión" className="mb-4">
          {error}
        </HotelAlert>
      )}

      {/* INDICADOR DE CARGA */}

      {cargando ? (
        <HotelLoader message="Cargando reservaciones..." />
      ) : (
        !error && (
          <CRow className="g-4 mb-4">
            {/* BUSCAR RESERVACION */}

            <CCol lg={5}>
              <CheckInSearch reservaciones={pendientes} onSelect={elegirReservacion} />
            </CCol>

            {/* PASOS DEL CHECK-IN */}

            <CCol lg={7}>
              {!seleccion ? (
                <HotelAlert color="info">
                  Seleccione una reservación para iniciar el check-in.
                </HotelAlert>
              ) : (
                <div className="d-grid gap-4">
                  <CheckInGuest
                    huesped={huesped}
                    verificado={huespedVerificado}
                    onVerify={setHuespedVerificado}
                  />

                  <CheckInRoom
                    habitacion={habitacion}
                    confirmada={habitacionConfirmada}
                    onConfirm={setHabitacionConfirmada}
                    liberando={liberando}
                    onLiberar={liberarHabitacion}
                  />

                  <CompanionForm
                    acompanantes={acompanantes}
                    maximo={(habitacion?.capacidad ?? 1) - 1}
                    onChange={setAcompanantes}
                  />

                  <CheckInSummary
                    reservacion={{
                      codigo: seleccion.Codigo_Reservacion,
                      huesped: seleccion.Huesped,
                      entrada: formatearFecha(seleccion.Fecha_Entrada_Esperada),
                      salida: formatearFecha(seleccion.Fecha_Salida_Esperada),
                      estado: 1,
                    }}
                    habitacion={habitacion}
                    acompanantes={acompanantes}
                    huespedVerificado={huespedVerificado}
                    habitacionConfirmada={habitacionConfirmada}
                    loading={guardando}
                    onConfirm={confirmarCheckIn}
                  />
                </div>
              )}
            </CCol>
          </CRow>
        )
      )}

      {/* RESULTADO DEL CHECK-IN */}

      <HotelResultModal resultado={resultado} onClose={() => setResultado(null)} />
    </>
  )
}

export default CheckIn
