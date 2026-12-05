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
    const [filas] = await pool.query("SELECT * FROM Pisos WHERE ID_Piso = ?", [
      req.params.id,
    ]);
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
      req.body || {};

    if (
      !Codigo_Piso?.trim() ||
      !Nombre_Piso?.trim() ||
      Capacidad_Habitaciones === undefined ||
      Capacidad_Habitaciones === null ||
      String(Capacidad_Habitaciones).trim() === ""
    ) {
      return res.status(400).json({
        ok: false,
        mensaje: "Código, nombre y capacidad son obligatorios",
      });
    }

    const capacidad = Number(Capacidad_Habitaciones);
    if (!Number.isInteger(capacidad) || capacidad <= 0) {
      return res.status(400).json({
        ok: false,
        mensaje: "La capacidad debe ser un número entero mayor a 0",
      });
    }

    const [resultado] = await pool.query(
      "INSERT INTO Pisos (Codigo_Piso, Nombre_Piso, Capacidad_Habitaciones, Observaciones) VALUES (?, ?, ?, ?)",
      [
        Codigo_Piso.trim(),
        Nombre_Piso.trim(),
        capacidad,
        Observaciones?.trim() || null,
      ],
    );

    res.status(201).json({
      ok: true,
      mensaje: "Piso creado correctamente",
      id: resultado.insertId,
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res
        .status(409)
        .json({ ok: false, mensaje: "Ya existe un piso con ese código" });
    }
    if (error.code === "ER_CHECK_CONSTRAINT_VIOLATED") {
      return res
        .status(400)
        .json({ ok: false, mensaje: "La capacidad debe ser mayor a 0" });
    }
    if (error.code === "ER_DATA_TOO_LONG") {
      return res.status(400).json({
        ok: false,
        mensaje: "Uno de los campos supera el límite de caracteres permitido",
      });
    }
    manejoErroresDB(res, error);
  }
};

const editarPiso = async (req, res) => {
  try {
    const { Codigo_Piso, Nombre_Piso, Capacidad_Habitaciones, Observaciones } =
      req.body || {};

    if (
      !Codigo_Piso?.trim() ||
      !Nombre_Piso?.trim() ||
      Capacidad_Habitaciones === undefined ||
      Capacidad_Habitaciones === null ||
      String(Capacidad_Habitaciones).trim() === ""
    ) {
      return res.status(400).json({
        ok: false,
        mensaje: "Código, nombre y capacidad son obligatorios",
      });
    }

    const capacidad = Number(Capacidad_Habitaciones);
    if (!Number.isInteger(capacidad) || capacidad <= 0) {
      return res.status(400).json({
        ok: false,
        mensaje: "La capacidad debe ser un número entero mayor a 0",
      });
    }

    const [resultado] = await pool.query(
      "UPDATE Pisos SET Codigo_Piso = ?, Nombre_Piso = ?, Capacidad_Habitaciones = ?, Observaciones = ? WHERE ID_Piso = ?",
      [
        Codigo_Piso.trim(),
        Nombre_Piso.trim(),
        capacidad,
        Observaciones?.trim() || null,
        req.params.id,
      ],
    );
    if (resultado.affectedRows === 0) {
      return res.status(404).json({ ok: false, mensaje: "Piso no encontrado" });
    }
    res.json({ ok: true, mensaje: "Piso actualizado correctamente" });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res
        .status(409)
        .json({ ok: false, mensaje: "Ya existe un piso con ese código" });
    }
    if (error.code === "ER_CHECK_CONSTRAINT_VIOLATED") {
      return res
        .status(400)
        .json({ ok: false, mensaje: "La capacidad debe ser mayor a 0" });
    }
    if (error.code === "ER_DATA_TOO_LONG") {
      return res.status(400).json({
        ok: false,
        mensaje: "Uno de los campos supera el límite de caracteres permitido",
      });
    }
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
    if (error.code === "ER_ROW_IS_REFERENCED_2") {
      return res.status(409).json({
        ok: false,
        mensaje:
          "No se puede eliminar el piso porque tiene habitaciones asignadas",
      });
    }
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
