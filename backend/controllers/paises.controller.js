const pool = require('../config/db');

// Función para listar los países
// GET /paises          -> solo activos (para el formulario de clientes)
// GET /paises?todos=1  -> activos e inactivos (para la pantalla de países)
const obtenerPaises = async (req, res) => {
  try {
    const soloActivos = req.query.todos !== '1';
    const [paises] = await pool.query(
      `SELECT ID_Pais, Nombre_Pais, Nacionalidad, Estado FROM Paises
       ${soloActivos ? 'WHERE Estado = 1' : ''} ORDER BY Nombre_Pais ASC`
    );
    res.json({ ok: true, datos: paises });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al consultar países', error: error.message });
  }
};

// Obtener un país por ID
const obtenerPaisById = async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.query('SELECT * FROM Paises WHERE ID_Pais = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ ok: false, mensaje: 'País no encontrado' });
    }
    res.json({ ok: true, datos: rows[0] });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al consultar país', error: error.message });
  }
};

// Función para registrar un nuevo país
const crearPais = async (req, res) => {
  const { Nombre_Pais, Nacionalidad, Estado } = req.body;

  if (!Nombre_Pais || !Nacionalidad) {
    return res.status(400).json({
      ok: false,
      mensaje: 'Nombre_Pais y Nacionalidad son obligatorios'
    });
  }

  try {
    const estadoFinal = Estado !== undefined ? Estado : 1;

    const [resultado] = await pool.query(
      'INSERT INTO Paises (Nombre_Pais, Nacionalidad, Estado) VALUES (?, ?, ?)',
      [Nombre_Pais.trim(), Nacionalidad.trim(), estadoFinal]
    );

    res.status(201).json({
      ok: true,
      mensaje: 'País registrado correctamente',
      id_pais: resultado.insertId
    });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al insertar país', error: error.message });
  }
};

// Actualizar un país existente
const actualizarPais = async (req, res) => {
  const { id } = req.params;
  const { Nombre_Pais, Nacionalidad, Estado } = req.body;

  if (!Nombre_Pais || !Nacionalidad) {
    return res.status(400).json({
      ok: false,
      mensaje: 'Nombre_Pais y Nacionalidad son obligatorios'
    });
  }

  try {
    const [rows] = await pool.query('SELECT * FROM Paises WHERE ID_Pais = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ ok: false, mensaje: 'País no encontrado' });
    }

    const estadoFinal = Estado !== undefined ? Estado : rows[0].Estado;

    await pool.query(
      'UPDATE Paises SET Nombre_Pais = ?, Nacionalidad = ?, Estado = ? WHERE ID_Pais = ?',
      [Nombre_Pais.trim(), Nacionalidad.trim(), estadoFinal, id]
    );

    res.json({ ok: true, mensaje: 'País actualizado correctamente' });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al actualizar país', error: error.message });
  }
};

// Eliminar un país (marcar como inactivo)
const eliminarPais = async (req, res) => {
  const { id } = req.params;

  try {
    const [rows] = await pool.query('SELECT * FROM Paises WHERE ID_Pais = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ ok: false, mensaje: 'País no encontrado' });
    }

    await pool.query('UPDATE Paises SET Estado = 0 WHERE ID_Pais = ?', [id]);

    res.json({ ok: true, mensaje: 'País eliminado correctamente' });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al eliminar país', error: error.message });
  }
};

// Exportamos ambas funciones para que las rutas puedan usarlas
module.exports = {
  obtenerPaises,
  obtenerPaisById,
  crearPais,
  actualizarPais,
  eliminarPais
};