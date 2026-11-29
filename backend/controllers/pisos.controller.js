const pool = require("../config/db");
const manejoErroresDB = require("../utils/manejoErroresDB");

const obtenerPisos = async (req, res) => {
  try {
    const [pisos] = await pool.query("SELECT * FROM Pisos");
    res.json({ ok: true, datos: pisos });
  } catch (error) {
    manejoErroresDB(res, error);
  }
};

const obtenerPisoPorId = async (req, res) => {
  try {
    const [filas] = await pool.query(
      "SELECT * FROM Pisos WHERE ID_Piso = ?",
      [req.params.id],
    );
    if (filas.length === 0) {
      return res.status(404).json({ ok: false, mensaje: "Piso no encontrado" });
    }
    res.json({ ok: true, datos: filas[0] });
  } catch (error) {
    manejoErroresDB(res, error);
  }
};

const crearPiso = async (req, res) => {
  try {
    const { Codigo_Piso, Nombre_Piso, Capacidad_Habitaciones, Observaciones } =
      req.body;

    if (
      !Codigo_Piso?.trim() ||
      !Nombre_Piso?.trim() ||
      Capacidad_Habitaciones === undefined
    ) {
      return res.status(400).json({
        ok: false,
        mensaje: "Codigo, nombre y capacidad son obligatorios",
      });
    }
    if (!(Capacidad_Habitaciones > 0)) {
      return res
        .status(400)
        .json({ ok: false, mensaje: "La capacidad debe ser mayor a 0" });
    }

    const [resultado] = await pool.query(
      "INSERT INTO Pisos (Codigo_Piso, Nombre_Piso, Capacidad_Habitaciones, Observaciones) VALUES (?, ?, ?, ?)",
      [
        Codigo_Piso.trim(),
        Nombre_Piso.trim(),
        Capacidad_Habitaciones,
        Observaciones?.trim() || null,
      ],
    );

    res.status(201).json({
      ok: true,
      mensaje: "Piso creado correctamente",
      id: resultado.insertId,
    });
  } catch (error) {
    manejoErroresDB(res, error);
  }
};

const editarPiso = async (req, res) => {
  try {
    const { Codigo_Piso, Nombre_Piso, Capacidad_Habitaciones, Observaciones } =
      req.body;

    if (
      !Codigo_Piso?.trim() ||
      !Nombre_Piso?.trim() ||
      Capacidad_Habitaciones === undefined
    ) {
      return res.status(400).json({
        ok: false,
        mensaje: "Codigo, nombre y capacidad son obligatorios",
      });
    }
    if (!(Capacidad_Habitaciones > 0)) {
      return res
        .status(400)
        .json({ ok: false, mensaje: "La capacidad debe ser mayor a 0" });
    }

    const [resultado] = await pool.query(
      "UPDATE Pisos SET Codigo_Piso = ?, Nombre_Piso = ?, Capacidad_Habitaciones = ?, Observaciones = ? WHERE ID_Piso = ?",
      [
        Codigo_Piso.trim(),
        Nombre_Piso.trim(),
        Capacidad_Habitaciones,
        Observaciones?.trim() || null,
        req.params.id,
      ],
    );
    if (resultado.affectedRows === 0) {
      return res.status(404).json({ ok: false, mensaje: "Piso no encontrado" });
    }
    res.json({ ok: true, mensaje: "Piso actualizado correctamente" });
  } catch (error) {
    manejoErroresDB(res, error);
  }
};

const eliminarPiso = async (req, res) => {
  try {
    const [resultado] = await pool.query(
      "DELETE FROM Pisos WHERE ID_Piso = ?",
      [req.params.id],
    );
    if (resultado.affectedRows === 0) {
      return res.status(404).json({ ok: false, mensaje: "Piso no encontrado" });
    }
    res.json({ ok: true, mensaje: "Piso eliminado correctamente" });
  } catch (error) {
    manejoErroresDB(res, error);
  }
};

module.exports = {
  obtenerPisos,
  obtenerPisoPorId,
  crearPiso,
  editarPiso,
  eliminarPiso,
};