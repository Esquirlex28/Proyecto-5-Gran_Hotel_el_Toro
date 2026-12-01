const pool = require("../config/db");
const manejoErroresDB = require("../utils/manejoErroresDB.js");

const obtenerHabitaciones = async (req, res) => {
  try {
    const [habitaciones] = await pool.query(
      "SELECT * FROM v_catalogo_habitaciones ORDER BY Numero_Habitacion",
    );
    res.json({ ok: true, datos: habitaciones });
  } catch (error) {
    manejoErroresDB(res, error);
  }
};

const obtenerHabitacionesconestado = async (req, res) => {
  try {
    const [habitaciones] = await pool.query(
      "SELECT * FROM v_estado_habitaciones ORDER BY ID_Piso, Numero_Habitacion",
    );
    res.json({ ok: true, datos: habitaciones });
  } catch (error) {
    manejoErroresDB(res, error);
  }
};

const obtenerHabitacionporID = async (req, res) => {
  try {
    const [habitaciones] = await pool.query(
      "SELECT * FROM v_catalogo_habitaciones WHERE ID_Habitacion = ?",
      [req.params.id],
    );
    if (habitaciones.length === 0) {
      return res
        .status(404)
        .json({ ok: false, mensaje: "Habitacion no encontrada" });
    }
    res.json({ ok: true, datos: habitaciones[0] });
  } catch (error) {
    manejoErroresDB(res, error);
  }
};

const crearHabitacion = async (req, res) => {
  try {
    const {
      Numero_Habitacion,
      ID_Tipo_Habitacion,
      ID_Piso,
      Tipo_Vista,
      ID_Estado_Habitacion,
    } = req.body;

    const numHabitacion = Number(Numero_Habitacion);
    if (
      Numero_Habitacion === undefined ||
      Numero_Habitacion === null ||
      String(Numero_Habitacion).trim() === "" ||
      !Number.isInteger(numHabitacion) ||
      numHabitacion <= 0
    ) {
      return res.status(400).json({
        ok: false,
        mensaje: "El número de habitación debe ser un entero mayor a 0",
      });
    }

    if (
      !ID_Tipo_Habitacion ||
      !ID_Piso ||
      !Tipo_Vista?.trim() ||
      !ID_Estado_Habitacion
    ) {
      return res
        .status(400)
        .json({ ok: false, mensaje: "Todos los campos son obligatorios" });
    }

    const [resultado] = await pool.query(
      "INSERT INTO Habitaciones (Numero_Habitacion, ID_Tipo_Habitacion, ID_Piso, Tipo_Vista, ID_Estado_Habitacion) VALUES (?, ?, ?, ?, ?)",
      [
        numHabitacion,
        ID_Tipo_Habitacion,
        ID_Piso,
        Tipo_Vista.trim(),
        ID_Estado_Habitacion,
      ],
    );

    res.status(201).json({
      ok: true,
      mensaje: "Habitacion registrada correctamente",
      id: resultado.insertId,
    });
  } catch (error) {
    manejoErroresDB(res, error);
  }
};

const editarHabitacion = async (req, res) => {
  try {
    const {
      Numero_Habitacion,
      ID_Tipo_Habitacion,
      ID_Piso,
      Tipo_Vista,
      ID_Estado_Habitacion,
    } = req.body;

    const numHabitacion = Number(Numero_Habitacion);
    if (
      Numero_Habitacion === undefined ||
      Numero_Habitacion === null ||
      String(Numero_Habitacion).trim() === "" ||
      !Number.isInteger(numHabitacion) ||
      numHabitacion <= 0
    ) {
      return res.status(400).json({
        ok: false,
        mensaje: "El número de habitación debe ser un entero mayor a 0",
      });
    }

    if (
      !ID_Tipo_Habitacion ||
      !ID_Piso ||
      !Tipo_Vista?.trim() ||
      !ID_Estado_Habitacion
    ) {
      return res
        .status(400)
        .json({ ok: false, mensaje: "Todos los campos son obligatorios" });
    }

    const [resultado] = await pool.query(
      "UPDATE Habitaciones SET Numero_Habitacion = ?, ID_Tipo_Habitacion = ?, ID_Piso = ?, Tipo_Vista = ?, ID_Estado_Habitacion = ? WHERE ID_Habitacion = ?",
      [
        numHabitacion,
        ID_Tipo_Habitacion,
        ID_Piso,
        Tipo_Vista.trim(),
        ID_Estado_Habitacion,
        req.params.id,
      ],
    );

    if (resultado.affectedRows === 0) {
      return res
        .status(404)
        .json({ ok: false, mensaje: "Habitacion no encontrada" });
    }

    res.json({ ok: true, mensaje: "Habitacion actualizada correctamente" });
  } catch (error) {
    manejoErroresDB(res, error);
  }
};

const eliminarHabitacion = async (req, res) => {
  try {
    const [resultado] = await pool.query(
      "DELETE FROM Habitaciones WHERE ID_Habitacion = ?",
      [req.params.id],
    );
    if (resultado.affectedRows === 0) {
      return res
        .status(404)
        .json({ ok: false, mensaje: "Habitacion no encontrada" });
    }
    res.json({ ok: true, mensaje: "Habitacion eliminada correctamente" });
  } catch (error) {
    manejoErroresDB(res, error);
  }
};

const cambiarEstadoHabitacion = async (req, res) => {
  try {
    const { ID_Estado_Habitacion, Nombre_Estado } = req.body;
    let idEstadoFinal = ID_Estado_Habitacion;

    if (!idEstadoFinal && !Nombre_Estado?.trim()) {
      return res.status(400).json({
        ok: false,
        mensaje: "Debe enviar ID_Estado_Habitacion o Nombre_Estado",
      });
    }

    if (!idEstadoFinal) {
      const [estados] = await pool.query(
        "SELECT ID_Estado_Habitacion FROM Estados_Habitacion WHERE Nombre_Estado = ?",
        [Nombre_Estado.trim()],
      );
      if (estados.length === 0) {
        return res
          .status(400)
          .json({ ok: false, mensaje: "El estado no existe" });
      }
      idEstadoFinal = estados[0].ID_Estado_Habitacion;
    }

    const [resultado] = await pool.query(
      "UPDATE Habitaciones SET ID_Estado_Habitacion = ? WHERE ID_Habitacion = ?",
      [idEstadoFinal, req.params.id],
    );

    if (resultado.affectedRows === 0) {
      return res
        .status(404)
        .json({ ok: false, mensaje: "Habitacion no encontrada" });
    }

    res.json({ ok: true, mensaje: "Estado actualizado correctamente" });
  } catch (error) {
    manejoErroresDB(res, error);
  }
};

module.exports = {
  obtenerHabitaciones,
  obtenerHabitacionporID,
  crearHabitacion,
  editarHabitacion,
  eliminarHabitacion,
  obtenerHabitacionesconestado,
  cambiarEstadoHabitacion,
};