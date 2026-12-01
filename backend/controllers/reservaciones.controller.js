const pool = require("../config/db");
const manejoErroresDB = require("../utils/manejoErroresDB");

const listarReservaciones = async (req, res) => {
  const idHuesped = req.query.idHuesped || null;
  const estado = req.query.estado || null;
  const idHabitacion = req.query.idHabitacion || null;

  const sql = `
    SELECT * FROM v_reservaciones_detalle
    WHERE (? IS NULL OR ID_Huesped = ?)
      AND (? IS NULL OR Estado = ?)
      AND (? IS NULL OR ID_Habitacion = ?)
  `;

  try {
    const [reservaciones] = await pool.query(sql, [
      idHuesped,
      idHuesped,
      estado,
      estado,
      idHabitacion,
      idHabitacion,
    ]);

    return res.status(200).json({
      ok: true,
      mensaje:
        reservaciones.length === 0
          ? "No se encontraron reservaciones con esos filtros"
          : "Reservaciones obtenidas correctamente",
      data: reservaciones,
    });
  } catch (error) {
    manejoErroresDB(res, error);
  }
};

const listarReservacionesporid = async (req, res) => {
  try {
    const [reservaciones] = await pool.query(
      "SELECT * FROM v_reservaciones_detalle WHERE ID_Reservacion = ?",
      [req.params.id],
    );

    if (reservaciones.length === 0) {
      return res
        .status(404)
        .json({ ok: false, mensaje: "Reservacion no encontrada" });
    }

    return res.status(200).json({
      ok: true,
      data: reservaciones,
    });
  } catch (error) {
    manejoErroresDB(res, error);
  }
};

const crearReservacion = async (req, res) => {
  let conexion;
  try {
    const {
      ID_Huesped,
      Fecha_Entrada_Esperada: entrada,
      Fecha_Salida_Esperada: salida,
      habitaciones,
    } = req.body;

    if (
      !ID_Huesped ||
      !entrada ||
      !salida ||
      !Array.isArray(habitaciones) ||
      habitaciones.length === 0
    ) {
      return res.status(400).json({ ok: false, mensaje: "Faltan datos" });
    }

    for (const h of habitaciones) {
      if (!h || !h.ID_Habitacion) {
        return res
          .status(400)
          .json({ ok: false, mensaje: "Falta el ID de una habitación" });
      }
    }

    const ids = habitaciones.map((h) => Number(h.ID_Habitacion));
    if (new Set(ids).size !== ids.length) {
      return res
        .status(400)
        .json({ ok: false, mensaje: "Hay habitaciones repetidas" });
    }

    const hoy = new Date().toLocaleDateString("en-CA", {
      timeZone: "America/Tegucigalpa",
    });
    if (entrada < hoy || salida <= entrada) {
      return res.status(400).json({ ok: false, mensaje: "Fechas no válidas" });
    }

    conexion = await pool.getConnection();
    await conexion.beginTransaction();

    const [existentes] = await conexion.query(
      "SELECT ID_Habitacion FROM Habitaciones WHERE ID_Habitacion IN (?) FOR UPDATE",
      [ids],
    );
    if (existentes.length !== ids.length) {
      await conexion.rollback();
      return res
        .status(404)
        .json({ ok: false, mensaje: "Alguna habitación no existe" });
    }

    const [enMantenimiento] = await conexion.query(
      `SELECT h.ID_Habitacion
       FROM Habitaciones h
       INNER JOIN Estados_Habitacion e ON e.ID_Estado_Habitacion = h.ID_Estado_Habitacion
       WHERE h.ID_Habitacion IN (?) AND e.Nombre_Estado = 'Mantenimiento'`,
      [ids],
    );
    if (entrada === hoy && enMantenimiento.length > 0) {
      await conexion.rollback();
      return res.status(409).json({
        ok: false,
        mensaje: "Alguna habitación está en mantenimiento",
      });
    }

    for (const id of ids) {
      const [solapadas] = await conexion.query(
        `SELECT r.Codigo_Reservacion
         FROM Reservaciones r
         INNER JOIN Detalle_Reservacion dr ON r.ID_Reservacion = dr.ID_Reservacion
         WHERE dr.ID_Habitacion = ?
           AND r.Fecha_Entrada_Esperada < ?
           AND r.Fecha_Salida_Esperada > ?
           AND r.Estado IN (1, 2)`,
        [id, salida, entrada],
      );
      if (solapadas.length > 0) {
        await conexion.rollback();
        return res.status(409).json({
          ok: false,
          mensaje: `La habitación ${id} ya está reservada en esas fechas`,
        });
      }
    }

    const temporal = Date.now().toString();
    const [resultado] = await conexion.query(
      `INSERT INTO Reservaciones
       (Codigo_Reservacion, ID_Huesped, Fecha_Entrada_Esperada, Fecha_Salida_Esperada)
       VALUES (?, ?, ?, ?)`,
      [temporal, ID_Huesped, entrada, salida],
    );

    const idReservacion = resultado.insertId;
    const codigo = `RES-${hoy.slice(0, 4)}-${String(idReservacion).padStart(4, "0")}`;
    await conexion.query(
      "UPDATE Reservaciones SET Codigo_Reservacion = ? WHERE ID_Reservacion = ?",
      [codigo, idReservacion],
    );

    for (const h of habitaciones) {
      await conexion.query(
        `INSERT INTO Detalle_Reservacion (ID_Habitacion, ID_Reservacion, Descripcion)
         VALUES (?, ?, ?)`,
        [h.ID_Habitacion, idReservacion, h.Descripcion || null],
      );
    }

    await conexion.commit();
    return res.status(201).json({
      ok: true,
      mensaje: "Reservación creada",
      data: { ID_Reservacion: idReservacion, Codigo_Reservacion: codigo },
    });
  } catch (error) {
    if (conexion) await conexion.rollback();
    manejoErroresDB(res, error);
  } finally {
    if (conexion) conexion.release();
  }
};

const habitacionesLibresEntreFechasYCapacidad = async (req, res) => {
  try {
    const {
      Fecha_Entrada_Esperada: entrada,
      Fecha_Salida_Esperada: salida,
      Capacidad_Maxima: capacidad,
    } = req.query;
    if (!entrada || !salida || !capacidad) {
      return res.status(400).json({ ok: false, mensaje: "Faltan datos" });
    }

    const hoy = new Date().toLocaleDateString("en-CA", {
      timeZone: "America/Tegucigalpa",
    });

    if (entrada < hoy || salida <= entrada) {
      return res.status(400).json({ ok: false, mensaje: "Fechas no válidas" });
    }

    if (Number(capacidad) <= 0 || !Number.isInteger(Number(capacidad))) {
      return res
        .status(400)
        .json({ ok: false, mensaje: "Capacidad no válida" });
    }
    const sql = `
  SELECT h.ID_Habitacion, h.Numero_Habitacion, t.Nombre_Tipo,t.Capacidad_Maxima, t.Tarifa_Base
  FROM Habitaciones AS h INNER JOIN Tipos_Habitacion AS t ON t.ID_Tipo_Habitacion = h.ID_Tipo_Habitacion
  INNER JOIN Estados_Habitacion AS e ON e.ID_Estado_Habitacion = h.ID_Estado_Habitacion
  WHERE NOT (e.Nombre_Estado = 'Mantenimiento' AND ? = CURDATE()) AND t.Capacidad_Maxima >= ? 
  AND h.ID_Habitacion NOT IN ( SELECT d.ID_Habitacion FROM Detalle_Reservacion AS d INNER JOIN Reservaciones AS r ON r.ID_Reservacion = d.ID_Reservacion
   WHERE r.Estado IN (1, 2)  AND r.Fecha_Entrada_Esperada < ? AND r.Fecha_Salida_Esperada > ?)
`;
    const [habitaciones] = await pool.query(sql, [
      entrada,
      capacidad,
      salida,
      entrada,
    ]);
    return res.status(200).json({
      ok: true,
      mensaje:
        habitaciones.length === 0
          ? "No se encontraron habitaciones disponibles para esas fechas"
          : "habitaciones obtenidas correctamente",
      data: habitaciones,
    });
  } catch (error) {
    manejoErroresDB(res, error);
  }
};

const cancelarReservacion = async (req, res) => {
  try {
    const { id } = req.params;

    const [resultado] = await pool.query(
      "UPDATE Reservaciones SET Estado = 4 WHERE Estado = 1 AND ID_Reservacion = ?",
      [id]
    );

    if (resultado.affectedRows === 0) {
      const [filas] = await pool.query(
        "SELECT * FROM Reservaciones WHERE ID_Reservacion = ?",
        [id]
      );

      if (filas.length === 0) {
        return res.status(404).json({ ok: false, mensaje: "Reservación no encontrada" });
      }
      return res.status(409).json({ ok: false, mensaje: "Solo se pueden cancelar reservaciones confirmadas" });
    }

    return res.status(200).json({ ok: true, mensaje: "Reservación cancelada" });
  } catch (error) {
    manejoErroresDB(res, error);
  }
};

const eliminarReservacion = async (req, res) => {
  try {
    const [resultado] = await pool.query(
      "DELETE FROM Reservaciones WHERE ID_Reservacion = ?",
      [req.params.id],
    );
    if (resultado.affectedRows === 0) {
      return res
        .status(404)
        .json({ ok: false, mensaje: "Reservacion no encontrada" });
    }
    res.json({ ok: true, mensaje: "Reservacion eliminada correctamente" });
  } catch (error) {
    manejoErroresDB(res, error);
  }
};

module.exports = {
  listarReservaciones,
  listarReservacionesporid,
  crearReservacion,
  habitacionesLibresEntreFechasYCapacidad,
  cancelarReservacion,
  eliminarReservacion
};
