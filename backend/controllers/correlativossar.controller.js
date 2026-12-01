const pool = require('../config/db');

// Listar todos los rangos SAR configurados
const obtenerCorrelativosSAR = async (req, res) => {
  try {
    const [filas] = await pool.query(
      'SELECT * FROM Correlativos_SAR ORDER BY ID_Correlativo_SAR DESC'
    );
    res.json({ ok: true, datos: filas });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al obtener correlativos SAR', error: error.message });
  }
};

// Obtener un rango SAR por ID
const obtenerCorrelativoSARById = async (req, res) => {
  try {
    const [filas] = await pool.query(
      'SELECT * FROM Correlativos_SAR WHERE ID_Correlativo_SAR = ?',
      [req.params.id]
    );
    if (filas.length === 0) {
      return res.status(404).json({ ok: false, mensaje: 'Rango SAR no encontrado' });
    }
    res.json({ ok: true, datos: filas[0] });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al obtener el rango SAR', error: error.message });
  }
};

// Registrar nuevo rango autorizado SAR
const registrarCorrelativoSAR = async (req, res) => {
  const {
    Codigo_CAI,
    Prefijo,
    Rango_Inicial,
    Rango_Final,
    Correlativo_Actual,
    Fecha_Autorizacion,
    Fecha_Limite_Emision,
    Estado
  } = req.body;

  if (!Codigo_CAI || !Prefijo || Rango_Inicial === undefined || Rango_Final === undefined || !Fecha_Autorizacion || !Fecha_Limite_Emision) {
    return res.status(400).json({ ok: false, mensaje: 'Todos los campos del rango SAR son obligatorios' });
  }

  const rInicial = Number(Rango_Inicial);
  const rFinal = Number(Rango_Final);
  const corrActual = Correlativo_Actual !== undefined ? Number(Correlativo_Actual) : rInicial - 1;

  if (!Number.isInteger(rInicial) || rInicial <= 0 || !Number.isInteger(rFinal) || rFinal < rInicial) {
    return res.status(400).json({ ok: false, mensaje: 'El rango inicial debe ser > 0 y el final >= inicial' });
  }

  if (!Number.isInteger(corrActual) || corrActual < rInicial - 1 || corrActual > rFinal) {
    return res.status(400).json({ ok: false, mensaje: 'Correlativo_Actual fuera del rango autorizado' });
  }

  if (new Date(Fecha_Limite_Emision) <= new Date(Fecha_Autorizacion)) {
    return res.status(400).json({ ok: false, mensaje: 'La fecha límite debe ser posterior a la autorización' });
  }

  try {
    const [resultado] = await pool.query(
      `INSERT INTO Correlativos_SAR 
       (Codigo_CAI, Prefijo, Rango_Inicial, Rango_Final, Correlativo_Actual, Fecha_Autorizacion, Fecha_Limite_Emision, Estado)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        Codigo_CAI.trim().toUpperCase(),
        Prefijo.trim(),
        rInicial,
        rFinal,
        corrActual,
        Fecha_Autorizacion,
        Fecha_Limite_Emision,
        Estado !== undefined ? Number(Estado) : 1
      ]
    );

    res.status(201).json({
      ok: true,
      mensaje: 'Rango SAR registrado correctamente',
      id_correlativo_sar: resultado.insertId
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ ok: false, mensaje: 'Ya existe un registro con ese Codigo_CAI' });
    }
    res.status(500).json({ ok: false, mensaje: 'Error al registrar rango SAR', error: error.message });
  }
};

// Actualizar rango SAR
const actualizarCorrelativoSAR = async (req, res) => {
  const { id } = req.params;
  const {
    Codigo_CAI,
    Prefijo,
    Rango_Inicial,
    Rango_Final,
    Correlativo_Actual,
    Fecha_Autorizacion,
    Fecha_Limite_Emision,
    Estado
  } = req.body;

  if (!Codigo_CAI || !Prefijo || Rango_Inicial === undefined || Rango_Final === undefined || Correlativo_Actual === undefined || !Fecha_Autorizacion || !Fecha_Limite_Emision || Estado === undefined) {
    return res.status(400).json({ ok: false, mensaje: 'Todos los campos son obligatorios' });
  }

  try {
    const [resultado] = await pool.query(
      `UPDATE Correlativos_SAR 
       SET Codigo_CAI = ?, Prefijo = ?, Rango_Inicial = ?, Rango_Final = ?, 
           Correlativo_Actual = ?, Fecha_Autorizacion = ?, Fecha_Limite_Emision = ?, Estado = ?
       WHERE ID_Correlativo_SAR = ?`,
      [
        Codigo_CAI.trim().toUpperCase(),
        Prefijo.trim(),
        Number(Rango_Inicial),
        Number(Rango_Final),
        Number(Correlativo_Actual),
        Fecha_Autorizacion,
        Fecha_Limite_Emision,
        Number(Estado),
        id
      ]
    );

    if (resultado.affectedRows === 0) {
      return res.status(404).json({ ok: false, mensaje: 'Rango SAR no encontrado' });
    }

    res.json({ ok: true, mensaje: 'Rango SAR actualizado correctamente' });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ ok: false, mensaje: 'Ya existe otro registro con ese Codigo_CAI' });
    }
    res.status(500).json({ ok: false, mensaje: 'Error al actualizar rango SAR', error: error.message });
  }
};

const cambiarEstadoCorrelativoSAR = async (req, res) => {
  const { id } = req.params;
  const { Estado } = req.body;

  if (![0, 1].includes(Number(Estado))) {
    return res.status(400).json({ ok: false, mensaje: 'El Estado debe ser 1 (Activo) o 0 (Inactivo)' });
  }

  try {
    const [resultado] = await pool.query(
      'UPDATE Correlativos_SAR SET Estado = ? WHERE ID_Correlativo_SAR = ?',
      [Number(Estado), id]
    );

    if (resultado.affectedRows === 0) {
      return res.status(404).json({ ok: false, mensaje: 'Rango SAR no encontrado' });
    }

    res.json({ ok: true, mensaje: 'Estado del rango SAR actualizado correctamente' });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al cambiar el estado del rango SAR', error: error.message });
  }
};

// Eliminar rango SAR (solo si no tiene facturas emitidas)
const eliminarCorrelativoSAR = async (req, res) => {
  try {
    const [resultado] = await pool.query(
      'DELETE FROM Correlativos_SAR WHERE ID_Correlativo_SAR = ?',
      [req.params.id]
    );

    if (resultado.affectedRows === 0) {
      return res.status(404).json({ ok: false, mensaje: 'Rango SAR no encontrado' });
    }

    res.json({ ok: true, mensaje: 'Rango SAR eliminado correctamente' });
  } catch (error) {
    if (error.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(400).json({
        ok: false,
        mensaje: 'No se puede eliminar este rango SAR porque ya tiene facturas emitidas'
      });
    }
    res.status(500).json({ ok: false, mensaje: 'Error al eliminar rango SAR', error: error.message });
  }
};

module.exports = {
  obtenerCorrelativosSAR,
  obtenerCorrelativoSARById,
  registrarCorrelativoSAR,
  actualizarCorrelativoSAR,
  cambiarEstadoCorrelativoSAR,
  eliminarCorrelativoSAR
};