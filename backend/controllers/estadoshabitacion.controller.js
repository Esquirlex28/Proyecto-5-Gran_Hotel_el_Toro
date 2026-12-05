const pool = require("../config/db");
const manejoErroresDB = require("../utils/manejoErroresDB");

const obtenerEstadosHabitacion = async (req, res) => {
  try {
    const [estados] = await pool.query("SELECT * FROM Estados_Habitacion");
    res.json({ ok: true, datos: estados });
  } catch (error) {
    manejoErroresDB(res, error);
  }
};

const obtenerEstadoHabitacionPorId = async (req, res) => {
  try {
    const [filas] = await pool.query(
      "SELECT * FROM Estados_Habitacion WHERE ID_Estado_Habitacion = ?",
      [req.params.id],
    );
    if (filas.length === 0) {
      return res
        .status(404)
        .json({ ok: false, mensaje: "Estado no encontrado" });
    }
    res.json({ ok: true, datos: filas[0] });
  } catch (error) {
    manejoErroresDB(res, error);
  }
};

const crearEstadoHabitacion = async (req, res) => {
  try {
    const { Nombre_Estado, Observaciones } = req.body || {};
    if (!Nombre_Estado?.trim()) {
      return res
        .status(400)
        .json({ ok: false, mensaje: "El nombre del estado es obligatorio" });
    }
    const [resultado] = await pool.query(
      "INSERT INTO Estados_Habitacion (Nombre_Estado, Observaciones) VALUES (?, ?)",
      [Nombre_Estado.trim(), Observaciones?.trim() || null],
    );
    res.status(201).json({
      ok: true,
      mensaje: "Estado creado correctamente",
      id: resultado.insertId,
    });
  } catch (error) {
    if (error.code === "ER_DATA_TOO_LONG") {
      return res.status(400).json({
        ok: false,
        mensaje: "Uno de los campos supera el límite de caracteres permitido",
      });
    }
    manejoErroresDB(res, error);
  }
};

const editarEstadoHabitacion = async (req, res) => {
  try {
    if ([1, 2, 3, 4, 6].includes(Number(req.params.id))) {
      return res.status(409).json({
        ok: false,
        mensaje: "Este estado es del sistema y no se puede modificar",
      });
    }
    const { Nombre_Estado, Observaciones } = req.body || {};
    if (!Nombre_Estado?.trim()) {
      return res
        .status(400)
        .json({ ok: false, mensaje: "El nombre del estado es obligatorio" });
    }
    const [resultado] = await pool.query(
      "UPDATE Estados_Habitacion SET Nombre_Estado = ?, Observaciones = ? WHERE ID_Estado_Habitacion = ?",
      [Nombre_Estado.trim(), Observaciones?.trim() || null, req.params.id],
    );
    if (resultado.affectedRows === 0) {
      return res
        .status(404)
        .json({ ok: false, mensaje: "Estado no encontrado" });
    }
    res.json({ ok: true, mensaje: "Estado actualizado correctamente" });
  } catch (error) {
    if (error.code === "ER_DATA_TOO_LONG") {
      return res.status(400).json({
        ok: false,
        mensaje: "Uno de los campos supera el límite de caracteres permitido",
      });
    }
    manejoErroresDB(res, error);
  }
};

const eliminarEstadoHabitacion = async (req, res) => {
  try {
     if ([1, 2, 3, 4, 6].includes(Number(req.params.id))) {
      return res.status(409).json({
        ok: false,
        mensaje: "Este estado es del sistema y no se puede eliminar",
      });
    }
    const [resultado] = await pool.query(
      "DELETE FROM Estados_Habitacion WHERE ID_Estado_Habitacion = ?",
      [req.params.id],
    );
    if (resultado.affectedRows === 0) {
      return res
        .status(404)
        .json({ ok: false, mensaje: "Estado no encontrado" });
    }
    res.json({ ok: true, mensaje: "Estado eliminado correctamente" });
  } catch (error) {
    if (error.code === "ER_ROW_IS_REFERENCED_2") {
      return res.status(409).json({
        ok: false,
        mensaje:
          "No se puede eliminar el estado porque está asignado a una o más habitaciones",
      });
    }
    manejoErroresDB(res, error);
  }
};

module.exports = {
  obtenerEstadosHabitacion,
  obtenerEstadoHabitacionPorId,
  crearEstadoHabitacion,
  editarEstadoHabitacion,
  eliminarEstadoHabitacion,
};
