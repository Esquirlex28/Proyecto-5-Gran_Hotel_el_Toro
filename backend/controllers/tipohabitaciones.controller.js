const pool = require("../config/db");
const manejoErroresDB = require("../utils/manejoErroresDB.js");

const obtenerTiposHabitacion = async (req, res) => {
  try {
    const [filas] = await pool.query("SELECT * FROM Tipos_Habitacion");
    res.json({ ok: true, datos: filas });
  } catch (error) {
    manejoErroresDB(res, error);
  }
};

const obtenerTipoHabitacionPorId = async (req, res) => {
  try {
    const [filas] = await pool.query(
      "SELECT * FROM Tipos_Habitacion WHERE ID_Tipo_Habitacion = ?",
      [req.params.id],
    );
    if (filas.length === 0) {
      return res
        .status(404)
        .json({ ok: false, mensaje: "Tipo de habitacion no encontrado" });
    }
    res.json({ ok: true, datos: filas[0] });
  } catch (error) {
    manejoErroresDB(res, error);
  }
};

const crearTipoHabitacion = async (req, res) => {
  try {
    const {
      Nombre_Tipo,
      Capacidad_Maxima,
      Tarifa_Base,
      Tarifa_Temporada_Alta,
    } = req.body || {};
    if (
      !Nombre_Tipo?.trim() ||
      Capacidad_Maxima === undefined ||
      Tarifa_Base === undefined ||
      Tarifa_Temporada_Alta === undefined
    ) {
      return res
        .status(400)
        .json({ ok: false, mensaje: "Todos los campos son obligatorios" });
    }

    const capacidad = Number(Capacidad_Maxima);
    const tarifaBase = Number(Tarifa_Base);
    const tarifaTemporadaAlta = Number(Tarifa_Temporada_Alta);

    if (!Number.isInteger(capacidad) || capacidad <= 0) {
      return res.status(400).json({
        ok: false,
        mensaje: "La capacidad debe ser mayor a 0",
      });
    }

    if (!Number.isFinite(tarifaBase) || tarifaBase <= 0) {
      return res
        .status(400)
        .json({ ok: false, mensaje: "La tarifa base debe ser mayor a 0" });
    }

    if (!Number.isFinite(tarifaTemporadaAlta) || tarifaTemporadaAlta <= 0) {
      return res
        .status(400)
        .json({
          ok: false,
          mensaje: "La tarifa por temporada alta debe ser mayor a 0",
        });
    }

    if (!(tarifaTemporadaAlta >= tarifaBase)) {
      return res.status(400).json({
        ok: false,
        mensaje:
          "La tarifa de temporada alta no puede ser menor a la tarifa base",
      });
    }

    const [resultado] = await pool.query(
      "INSERT INTO Tipos_Habitacion(Nombre_Tipo, Capacidad_Maxima, Tarifa_Base, Tarifa_Temporada_Alta) VALUES (?, ?, ?, ?)",
      [Nombre_Tipo.trim(), capacidad, tarifaBase, tarifaTemporadaAlta],
    );
    res.status(201).json({
      ok: true,
      mensaje: "Tipo de habitacion registrado correctamente",
      id: resultado.insertId,
    });
  } catch (error) {
    if (error.code === "ER_CHECK_CONSTRAINT_VIOLATED") {
      if (error.sqlMessage?.includes("CK_Capacidad_Maxima")) {
        return res.status(400).json({
          ok: false,
          mensaje: "La capacidad máxima debe ser mayor a 0",
        });
      }
      if (error.sqlMessage?.includes("CK_Tarifa_Positiva")) {
        return res
          .status(400)
          .json({ ok: false, mensaje: "La tarifa base debe ser mayor a 0" });
      }
      if (error.sqlMessage?.includes("CK_Tarifa_Temporada_Valida")) {
        return res.status(400).json({
          ok: false,
          mensaje:
            "La tarifa de temporada alta no puede ser menor a la tarifa base",
        });
      }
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

const editarTipoHabitacion = async (req, res) => {
  try {
    const {
      Nombre_Tipo,
      Capacidad_Maxima,
      Tarifa_Base,
      Tarifa_Temporada_Alta,
    } = req.body || {};
    if (
      !Nombre_Tipo?.trim() ||
      Capacidad_Maxima === undefined ||
      Tarifa_Base === undefined ||
      Tarifa_Temporada_Alta === undefined
    ) {
      return res
        .status(400)
        .json({ ok: false, mensaje: "Todos los campos son obligatorios" });
    }

    const capacidad = Number(Capacidad_Maxima);
    const tarifaBase = Number(Tarifa_Base);
    const tarifaTemporadaAlta = Number(Tarifa_Temporada_Alta);

    if (!Number.isInteger(capacidad) || capacidad <= 0) {
      return res.status(400).json({
        ok: false,
        mensaje: "La capacidad debe ser mayor a 0",
      });
    }

    if (!Number.isFinite(tarifaBase) || tarifaBase <= 0) {
      return res
        .status(400)
        .json({ ok: false, mensaje: "La tarifa base debe ser mayor a 0" });
    }

    if (!Number.isFinite(tarifaTemporadaAlta) || tarifaTemporadaAlta <= 0) {
      return res
        .status(400)
        .json({
          ok: false,
          mensaje: "La tarifa por temporada alta debe ser mayor a 0",
        });
    }

    if (!(tarifaTemporadaAlta >= tarifaBase)) {
      return res.status(400).json({
        ok: false,
        mensaje:
          "La tarifa de temporada alta no puede ser menor a la tarifa base",
      });
    }

    const [resultado] = await pool.query(
      "UPDATE Tipos_Habitacion SET Nombre_Tipo = ?, Capacidad_Maxima = ?, Tarifa_Base = ?, Tarifa_Temporada_Alta = ? WHERE ID_Tipo_Habitacion = ?",
      [
        Nombre_Tipo.trim(),
        capacidad,
        tarifaBase,
        tarifaTemporadaAlta,
        req.params.id,
      ],
    );
    if (resultado.affectedRows === 0) {
      return res
        .status(404)
        .json({ ok: false, mensaje: "Tipo de habitacion no encontrado" });
    }
    res.json({
      ok: true,
      mensaje: "Tipo de habitacion actualizado correctamente",
    });
  } catch (error) {
    if (error.code === "ER_CHECK_CONSTRAINT_VIOLATED") {
      if (error.sqlMessage?.includes("CK_Capacidad_Maxima")) {
        return res.status(400).json({
          ok: false,
          mensaje: "La capacidad máxima debe ser mayor a 0",
        });
      }
      if (error.sqlMessage?.includes("CK_Tarifa_Positiva")) {
        return res
          .status(400)
          .json({ ok: false, mensaje: "La tarifa base debe ser mayor a 0" });
      }
      if (error.sqlMessage?.includes("CK_Tarifa_Temporada_Valida")) {
        return res.status(400).json({
          ok: false,
          mensaje:
            "La tarifa de temporada alta no puede ser menor a la tarifa base",
        });
      }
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

const eliminarTipoHabitacion = async (req, res) => {
  try {
    const [resultado] = await pool.query(
      "DELETE FROM Tipos_Habitacion WHERE ID_Tipo_Habitacion = ?",
      [req.params.id],
    );
    if (resultado.affectedRows === 0) {
      return res
        .status(404)
        .json({ ok: false, mensaje: "Tipo de habitacion no encontrado" });
    }
    res.json({
      ok: true,
      mensaje: "Tipo de habitacion eliminado correctamente",
    });
  } catch (error) {
    if (error.code === "ER_ROW_IS_REFERENCED_2") {
      if (error.sqlMessage?.includes("FK_Habitacion_Tipo")) {
        return res.status(409).json({
          ok: false,
          mensaje:
            "No se puede eliminar el tipo de habitación porque tiene habitaciones asociadas",
        });
      }
      if (error.sqlMessage?.includes("FK_Tipo_Habitacion_Comodidad")) {
        return res.status(409).json({
          ok: false,
          mensaje:
            "No se puede eliminar el tipo de habitación porque tiene comodidades asignadas",
        });
      }
    }
    manejoErroresDB(res, error);
  }
};

module.exports = {
  obtenerTiposHabitacion,
  obtenerTipoHabitacionPorId,
  crearTipoHabitacion,
  editarTipoHabitacion,
  eliminarTipoHabitacion,
};
