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
    } = req.body || {};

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
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        ok: false,
        mensaje: "Ya existe una habitación con ese número",
      });
    }
    if (error.code === "ER_CHECK_CONSTRAINT_VIOLATED") {
      return res.status(400).json({
        ok: false,
        mensaje: "El número de habitación debe ser mayor a 0",
      });
    }
    if (error.code === "ER_NO_REFERENCED_ROW_2") {
      if (error.sqlMessage?.includes("FK_Habitacion_Tipo")) {
        return res.status(400).json({
          ok: false,
          mensaje: "El tipo de habitación indicado no existe",
        });
      }
      if (error.sqlMessage?.includes("FK_Habitacion_Piso")) {
        return res
          .status(400)
          .json({ ok: false, mensaje: "El piso indicado no existe" });
      }
      if (error.sqlMessage?.includes("FK_Habitacion_Estado")) {
        return res.status(400).json({
          ok: false,
          mensaje: "El estado de habitación indicado no existe",
        });
      }
    }
    if (error.code === "ER_DATA_TOO_LONG") {
      return res.status(400).json({
        ok: false,
        mensaje: "El campo Tipo_Vista supera el límite de 500 caracteres",
      });
    }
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
    } = req.body || {};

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
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        ok: false,
        mensaje: "Ya existe una habitación con ese número",
      });
    }
    if (error.code === "ER_CHECK_CONSTRAINT_VIOLATED") {
      return res.status(400).json({
        ok: false,
        mensaje: "El número de habitación debe ser mayor a 0",
      });
    }
    if (error.code === "ER_NO_REFERENCED_ROW_2") {
      if (error.sqlMessage?.includes("FK_Habitacion_Tipo")) {
        return res.status(400).json({
          ok: false,
          mensaje: "El tipo de habitación indicado no existe",
        });
      }
      if (error.sqlMessage?.includes("FK_Habitacion_Piso")) {
        return res
          .status(400)
          .json({ ok: false, mensaje: "El piso indicado no existe" });
      }
      if (error.sqlMessage?.includes("FK_Habitacion_Estado")) {
        return res.status(400).json({
          ok: false,
          mensaje: "El estado de habitación indicado no existe",
        });
      }
    }
    if (error.code === "ER_DATA_TOO_LONG") {
      return res.status(400).json({
        ok: false,
        mensaje: "El campo Tipo_Vista supera el límite de 500 caracteres",
      });
    }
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
    if (error.code === "ER_ROW_IS_REFERENCED_2") {
      if (error.sqlMessage?.includes("FK_Detalle_Habitacion")) {
        return res.status(409).json({
          ok: false,
          mensaje:
            "No se puede eliminar la habitación porque tiene reservaciones asociadas",
        });
      }
      if (error.sqlMessage?.includes("FK_Estancia_Habitacion")) {
        return res.status(409).json({
          ok: false,
          mensaje:
            "No se puede eliminar la habitación porque tiene estancias registradas",
        });
      }
    }
    manejoErroresDB(res, error);
  }
};

const cambiarEstadoHabitacion = async (req, res) => {
  try {
    const { ID_Estado_Habitacion, Nombre_Estado } = req.body || {};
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

    const [estanciaActiva] = await pool.query(
      "SELECT ID_Estancia FROM Estancias WHERE ID_Habitacion = ? AND Fecha_Salida IS NULL",
      [req.params.id],
    );

    if (estanciaActiva.length > 0) {
      return res.status(409).json({
        ok: false,
        mensaje:
          "No se puede cambiar el estado mientras la habitación tiene una estancia activa",
      });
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
    if (error.code === "ER_NO_REFERENCED_ROW_2") {
      return res.status(400).json({
        ok: false,
        mensaje: "El estado de habitación indicado no existe",
      });
    }
    manejoErroresDB(res, error);
  }
};

const obtenerHabitacionesSucias = async (req, res) => {
  try {
    const [filas] = await pool.query(
      `SELECT *
       FROM v_estado_habitaciones
       WHERE ID_Estado_Habitacion = (SELECT ID_Estado_Habitacion FROM Estados_Habitacion WHERE Nombre_Estado = 'Sucia')
       ORDER BY ID_Piso ASC, Numero_Habitacion ASC`,
    );
    res.json({ ok: true, datos: filas });
  } catch (error) {
    manejoErroresDB(res, error);
  }
};

const marcarHabitacionLimpia = async (req, res) => {
  try {
    const [habitaciones] = await pool.query(
      "SELECT ID_Habitacion, Numero_Habitacion, ID_Estado_Habitacion FROM Habitaciones WHERE ID_Habitacion = ?",
      [req.params.id],
    );
    if (habitaciones.length === 0) {
      return res
        .status(404)
        .json({ ok: false, mensaje: "Habitación no encontrada" });
    }

    if (habitaciones[0].ID_Estado_Habitacion !== 4) {
      return res.status(409).json({
        ok: false,
        mensaje:
          "Solo se pueden marcar como limpias las habitaciones en estado Sucia",
      });
    }

    await pool.query(
      "UPDATE Habitaciones SET ID_Estado_Habitacion = 1 WHERE ID_Habitacion = ?",
      [req.params.id],
    );

    res.json({
      ok: true,
      mensaje: `Habitación ${habitaciones[0].Numero_Habitacion} marcada como limpia y disponible`,
    });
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
  obtenerHabitacionesSucias,
  marcarHabitacionLimpia,
};
