const pool = require('../config/db');

const obtenerTemporadasAlta = async (req, res) => {
  try {
    const [filas] = await pool.query(
      'SELECT * FROM Temporadas_Alta ORDER BY Fecha_Inicio ASC'
    );
    res.json({ ok: true, datos: filas });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al obtener temporadas altas', error: error.message });
  }
};

const obtenerTemporadaAltaById = async (req, res) => {
  try {
    const [filas] = await pool.query(
      'SELECT * FROM Temporadas_Alta WHERE ID_Temporada_Alta = ?',
      [req.params.id]
    );
    if (filas.length === 0) {
      return res.status(404).json({ ok: false, mensaje: 'Temporada alta no encontrada' });
    }
    res.json({ ok: true, datos: filas[0] });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al obtener la temporada alta', error: error.message });
  }
};

const crearTemporadaAlta = async (req, res) => {
  const { Nombre_Temporada, Fecha_Inicio, Fecha_Fin, Estado } = req.body;

  if (!Nombre_Temporada?.trim() || !Fecha_Inicio || !Fecha_Fin) {
    return res.status(400).json({ ok: false, mensaje: 'Nombre_Temporada, Fecha_Inicio y Fecha_Fin son obligatorios' });
  }

  if (new Date(Fecha_Fin) < new Date(Fecha_Inicio)) {
    return res.status(400).json({ ok: false, mensaje: 'La fecha final no puede ser menor a la fecha inicial' });
  }

  try {
    const [resultado] = await pool.query(
      'INSERT INTO Temporadas_Alta (Nombre_Temporada, Fecha_Inicio, Fecha_Fin, Estado) VALUES (?, ?, ?, ?)',
      [Nombre_Temporada.trim(), Fecha_Inicio, Fecha_Fin, Estado !== undefined ? Number(Estado) : 1]
    );

    res.status(201).json({
      ok: true,
      mensaje: 'Temporada alta registrada correctamente',
      id_temporada_alta: resultado.insertId
    });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al registrar temporada alta', error: error.message });
  }
};

const actualizarTemporadaAlta = async (req, res) => {
  const { id } = req.params;
  const { Nombre_Temporada, Fecha_Inicio, Fecha_Fin, Estado } = req.body;

  if (!Nombre_Temporada?.trim() || !Fecha_Inicio || !Fecha_Fin || Estado === undefined) {
    return res.status(400).json({ ok: false, mensaje: 'Todos los campos son obligatorios' });
  }

  if (new Date(Fecha_Fin) < new Date(Fecha_Inicio)) {
    return res.status(400).json({ ok: false, mensaje: 'La fecha final no puede ser menor a la fecha inicial' });
  }

  try {
    const [resultado] = await pool.query(
      'UPDATE Temporadas_Alta SET Nombre_Temporada = ?, Fecha_Inicio = ?, Fecha_Fin = ?, Estado = ? WHERE ID_Temporada_Alta = ?',
      [Nombre_Temporada.trim(), Fecha_Inicio, Fecha_Fin, Number(Estado), id]
    );

    if (resultado.affectedRows === 0) {
      return res.status(404).json({ ok: false, mensaje: 'Temporada alta no encontrada' });
    }

    res.json({ ok: true, mensaje: 'Temporada alta actualizada correctamente' });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al actualizar temporada alta', error: error.message });
  }
};

const cambiarEstadoTemporadaAlta = async (req, res) => {
  const { id } = req.params;
  const { Estado } = req.body;

  if (![0, 1].includes(Number(Estado))) {
    return res.status(400).json({ ok: false, mensaje: 'El Estado debe ser 1 (Activo) o 0 (Inactivo)' });
  }

  try {
    const [resultado] = await pool.query(
      'UPDATE Temporadas_Alta SET Estado = ? WHERE ID_Temporada_Alta = ?',
      [Number(Estado), id]
    );

    if (resultado.affectedRows === 0) {
      return res.status(404).json({ ok: false, mensaje: 'Temporada alta no encontrada' });
    }

    res.json({ ok: true, mensaje: 'Estado de la temporada alta actualizado correctamente' });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al cambiar el estado de la temporada alta', error: error.message });
  }
};

const eliminarTemporadaAlta = async (req, res) => {
  try {
    const [resultado] = await pool.query(
      'DELETE FROM Temporadas_Alta WHERE ID_Temporada_Alta = ?',
      [req.params.id]
    );

    if (resultado.affectedRows === 0) {
      return res.status(404).json({ ok: false, mensaje: 'Temporada alta no encontrada' });
    }

    res.json({ ok: true, mensaje: 'Temporada alta eliminada correctamente' });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al eliminar temporada alta', error: error.message });
  }
};

module.exports = {
  obtenerTemporadasAlta,
  obtenerTemporadaAltaById,
  crearTemporadaAlta,
  actualizarTemporadaAlta,
  cambiarEstadoTemporadaAlta,
  eliminarTemporadaAlta
};