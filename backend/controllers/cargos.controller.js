const pool = require('../config/db');

// Listar todos los cargos disponibles
const obtenerCargos = async (req, res) => {
  try {
    const [cargos] = await pool.query('SELECT * FROM Cargos_Empleado ORDER BY ID_Cargo ASC');
    res.json({ ok: true, datos: cargos });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al obtener cargos', error: error.message });
  }
};

// Obtener un cargo por ID
const obtenerCargoById = async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.query('SELECT * FROM Cargos_Empleado WHERE ID_Cargo = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ ok: false, mensaje: 'Cargo no encontrado' });
    }
    res.json({ ok: true, datos: rows[0] });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al obtener el cargo', error: error.message });
  }
};

// Crear un nuevo cargo
const crearCargo = async (req, res) => {
  const { Nombre_Cargo, Descripcion, Salario_Base } = req.body;

  if (!Nombre_Cargo || !Descripcion || !Salario_Base) {
    return res.status(400).json({
      ok: false,
      mensaje: 'Nombre_Cargo, Descripcion y Salario_Base son obligatorios'
    });
  }

  if (Number(Salario_Base) <= 0) {
    return res.status(400).json({ ok: false, mensaje: 'El Salario_Base debe ser mayor a 0' });
  }

  try {
    const query = `
      INSERT INTO Cargos_Empleado (Nombre_Cargo, Descripcion, Salario_Base)
      VALUES (?, ?, ?)
    `;
    const [resultado] = await pool.query(query, [
      Nombre_Cargo.trim(),
      Descripcion.trim(),
      Salario_Base
    ]);

    res.status(201).json({
      ok: true,
      mensaje: 'Cargo registrado correctamente',
      id_cargo: resultado.insertId
    });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al registrar cargo', error: error.message });
  }
};

// Actualizar un cargo
const actualizarCargo = async (req, res) => {
  const { id } = req.params;
  const { Nombre_Cargo, Descripcion, Salario_Base } = req.body;

  if (!Nombre_Cargo || !Descripcion || !Salario_Base) {
    return res.status(400).json({
      ok: false,
      mensaje: 'Nombre_Cargo, Descripcion y Salario_Base son obligatorios'
    });
  }

  if (Number(Salario_Base) <= 0) {
    return res.status(400).json({ ok: false, mensaje: 'El Salario_Base debe ser mayor a 0' });
  }

  try {
    const [result] = await pool.query(
      'UPDATE Cargos_Empleado SET Nombre_Cargo = ?, Descripcion = ?, Salario_Base = ? WHERE ID_Cargo = ?',
      [Nombre_Cargo.trim(), Descripcion.trim(), Salario_Base, id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ ok: false, mensaje: 'Cargo no encontrado' });
    }
    res.json({ ok: true, mensaje: 'Cargo actualizado correctamente' });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al actualizar el cargo', error: error.message });
  }
};

// Eliminar un cargo
const eliminarCargo = async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await pool.query('DELETE FROM Cargos_Empleado WHERE ID_Cargo = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ ok: false, mensaje: 'Cargo no encontrado' });
    }
    res.json({ ok: true, mensaje: 'Cargo eliminado correctamente' });
  } catch (error) {
    if (error.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(400).json({
        ok: false,
        mensaje: 'No se puede eliminar el cargo porque tiene empleados asignados'
      });
    }
    res.status(500).json({ ok: false, mensaje: 'Error al eliminar el cargo', error: error.message });
  }
};

module.exports = {
  obtenerCargos,
  obtenerCargoById,
  crearCargo,
  actualizarCargo,
  eliminarCargo
};