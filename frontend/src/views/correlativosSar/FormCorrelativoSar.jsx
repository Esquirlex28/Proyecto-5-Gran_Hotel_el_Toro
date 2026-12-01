import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { CRow, CCol } from '@coreui/react'

import CIcon from '@coreui/icons-react'
import { cilBarcode } from '@coreui/icons'

import { postCorrelativoSar, getCorrelativoSar, putCorrelativoSar } from '../../service/api'

import {
  HotelForm,
  HotelInput,
  HotelDateInput,
  HotelSwitch,
  HotelAlert,
  HotelLoader,
  HotelResultModal,
} from '../../components/hotel'

const FormCorrelativoSar = () => {
  const navigate = useNavigate()
  const { id } = useParams()

  const esEdicion = id !== undefined

  // RESULTADO DE LA PETICION: null = sin mostrar, { ok, mensaje } = mostrar modal
  const [resultado, setResultado] = useState(null)
  // Solo hay que esperar (loader) cuando se edita, porque hay que traer el rango
  const [cargando, setCargando] = useState(esEdicion)
  const [guardando, setGuardando] = useState(false)
  const [errorCarga, setErrorCarga] = useState('')

  const [correlativo, setCorrelativo] = useState({
    Codigo_CAI: '',
    Prefijo: '',
    Rango_Inicial: '',
    Rango_Final: '',
    Correlativo_Actual: '',
    Fecha_Autorizacion: '',
    Fecha_Limite_Emision: '',
    Estado: 1,
  })

  // OBTENER EL RANGO CUANDO SE EDITA

  useEffect(() => {
    if (!esEdicion) return

    getCorrelativoSar(id)
      .then((res) => {
        if (!res.ok) {
          setErrorCarga(res.mensaje)
          return
        }

        // Solo se copian los campos que usa el formulario
        setCorrelativo({
          Codigo_CAI: res.datos.Codigo_CAI,
          Prefijo: res.datos.Prefijo,
          Rango_Inicial: res.datos.Rango_Inicial,
          Rango_Final: res.datos.Rango_Final,
          Correlativo_Actual: res.datos.Correlativo_Actual,
          Fecha_Autorizacion: String(res.datos.Fecha_Autorizacion).slice(0, 10),
          Fecha_Limite_Emision: String(res.datos.Fecha_Limite_Emision).slice(0, 10),
          Estado: Number(res.datos.Estado),
        })
      })
      .catch(() => setErrorCarga('No fue posible conectar con el servidor.'))
      .finally(() => setCargando(false))
  }, [id, esEdicion])

  // CAMBIOS EN LOS CAMPOS

  const handleChange = (e) => {
    const { name, value } = e.target

    setCorrelativo((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  // GUARDAR RANGO SAR

  const handleSubmit = (e) => {
    e.preventDefault()

    const peticionCorrelativo = {
      Codigo_CAI: correlativo.Codigo_CAI.trim(),
      Prefijo: correlativo.Prefijo.trim(),
      Rango_Inicial: Number(correlativo.Rango_Inicial),
      Rango_Final: Number(correlativo.Rango_Final),
      Fecha_Autorizacion: correlativo.Fecha_Autorizacion,
      Fecha_Limite_Emision: correlativo.Fecha_Limite_Emision,
      Estado: Number(correlativo.Estado),
    }

    // Al crear, el backend pone el correlativo actual en (rango inicial - 1) porque aun no hay facturas
    if (esEdicion) {
      peticionCorrelativo.Correlativo_Actual = Number(correlativo.Correlativo_Actual)
    }

    // Solo UNA peticion: PUT si se esta editando, POST si se esta creando

    const peticion = esEdicion
      ? putCorrelativoSar(id, peticionCorrelativo)
      : postCorrelativoSar(peticionCorrelativo)

    setGuardando(true)

    peticion
      // fetch no falla con errores 400/409/500: el backend responde { ok: false, mensaje }
      .then((res) => {
        setResultado({
          ok: Boolean(res.ok),
          mensaje: res.mensaje || (res.ok ? 'Operación realizada.' : 'No fue posible guardar.'),
        })
      })
      // Aqui solo se llega si el servidor no responde
      .catch(() => {
        setResultado({ ok: false, mensaje: 'No fue posible conectar con el servidor.' })
      })
      .finally(() => setGuardando(false))
  }

  // CERRAR EL MODAL: si salio bien se regresa, si fallo se queda para corregir

  const cerrarModal = () => {
    const exito = resultado?.ok

    setResultado(null)

    if (exito) {
      navigate('/panel/correlativossar')
    }
  }

  const bloqueado = guardando || Boolean(errorCarga)

  return (
    <>
      {/* MODAL CON EL RESULTADO DE LA PETICION */}

      <HotelResultModal resultado={resultado} onClose={cerrarModal} />

      {/* ERROR AL CARGAR LOS DATOS */}

      {errorCarga && (
        <HotelAlert color="danger" title="Error de conexión" className="mb-4">
          {errorCarga}
        </HotelAlert>
      )}

      {/* INDICADOR DE CARGA */}

      {cargando ? (
        <HotelLoader message="Cargando información del rango SAR..." />
      ) : (
        <HotelForm
          title={esEdicion ? 'Editar rango SAR' : 'Crear rango SAR'}
          subtitle={
            esEdicion
              ? 'Modifique la información del rango autorizado.'
              : 'Complete la información del nuevo rango autorizado por el SAR.'
          }
          icon={<CIcon icon={cilBarcode} size="xl" />}
          onSubmit={handleSubmit}
          onCancel={() => navigate('/panel/correlativossar')}
          submitText="Guardar"
          loading={guardando}
          disabled={bloqueado}
          className="mb-4"
        >
          <CRow className="g-4">
            {/* CODIGO CAI */}

            <CCol md={8}>
              <HotelInput
                type="text"
                name="Codigo_CAI"
                label="Código CAI"
                placeholder="A1B2C3-D4E5F6-G7H8I9-J0K1L2-M3N4O5-P6"
                maxLength={50}
                required
                disabled={bloqueado}
                value={correlativo.Codigo_CAI}
                onChange={handleChange}
              />
            </CCol>

            {/* PREFIJO */}

            <CCol md={4}>
              <HotelInput
                type="text"
                name="Prefijo"
                label="Prefijo"
                placeholder="000-001-01-"
                maxLength={11}
                required
                disabled={bloqueado}
                value={correlativo.Prefijo}
                onChange={handleChange}
              />
            </CCol>

            {/* RANGO INICIAL */}

            <CCol md={esEdicion ? 4 : 6}>
              <HotelInput
                type="number"
                name="Rango_Inicial"
                label="Rango inicial"
                placeholder="1"
                min={1}
                step={1}
                required
                disabled={bloqueado}
                value={correlativo.Rango_Inicial}
                onChange={handleChange}
              />
            </CCol>

            {/* RANGO FINAL */}

            <CCol md={esEdicion ? 4 : 6}>
              <HotelInput
                type="number"
                name="Rango_Final"
                label="Rango final"
                placeholder="5000"
                min={correlativo.Rango_Inicial || 1}
                step={1}
                required
                disabled={bloqueado}
                value={correlativo.Rango_Final}
                onChange={handleChange}
              />
            </CCol>

            {/* CORRELATIVO ACTUAL: solo al editar, al crear lo calcula el backend */}

            {esEdicion && (
              <CCol md={4}>
                <HotelInput
                  type="number"
                  name="Correlativo_Actual"
                  label="Último número emitido"
                  min={Number(correlativo.Rango_Inicial) - 1}
                  max={correlativo.Rango_Final}
                  step={1}
                  required
                  disabled={bloqueado}
                  value={correlativo.Correlativo_Actual}
                  onChange={handleChange}
                />
              </CCol>
            )}

            {/* FECHA DE AUTORIZACION */}

            <CCol md={6}>
              <HotelDateInput
                name="Fecha_Autorizacion"
                label="Fecha de autorización"
                required
                disabled={bloqueado}
                value={correlativo.Fecha_Autorizacion}
                onChange={handleChange}
              />
            </CCol>

            {/* FECHA LIMITE DE EMISION */}

            <CCol md={6}>
              <HotelDateInput
                name="Fecha_Limite_Emision"
                label="Fecha límite de emisión"
                min={correlativo.Fecha_Autorizacion || undefined}
                required
                disabled={bloqueado}
                value={correlativo.Fecha_Limite_Emision}
                onChange={handleChange}
              />
            </CCol>

            {/* ESTADO: solo al editar, al crear queda activo */}

            {esEdicion && (
              <CCol md={4}>
                <HotelSwitch
                  label="Estado"
                  name="Estado"
                  helpText="Solo se factura con un rango activo."
                  disabled={bloqueado}
                  checked={Number(correlativo.Estado) === 1}
                  onChange={(e) =>
                    setCorrelativo((prev) => ({ ...prev, Estado: e.target.checked ? 1 : 0 }))
                  }
                />
              </CCol>
            )}
          </CRow>
        </HotelForm>
      )}
    </>
  )
}

export default FormCorrelativoSar
