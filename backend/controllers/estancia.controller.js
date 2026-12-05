const pool = require("../config/db");
const manejoErroresDB = require("../utils/manejoErroresDB");

// GET /estancias            -> todas las estancias
// GET /estancias?activas=1  -> solo las que no tienen check-out (para consumos y check-out)
const listarEstancias = async (req, res) => {
  try {
    const soloActivas = req.query.activas === "1";
    const [filas] = await pool.query(
      `SELECT * FROM v_estancias_detalle
       ${soloActivas ? "WHERE Fecha_Salida IS NULL" : ""}
       ORDER BY Fecha_Entrada DESC`,
    );
    return res.status(200).json({ ok: true, datos: filas });
  } catch (error) {
    manejoErroresDB(res, error);
  }
};

const listarEstanciaPorId = async (req, res) => {
  try {
    const [filas] = await pool.query(
      "SELECT * FROM v_estancias_detalle WHERE ID_Estancia = ?",
      [req.params.id],
    );

    if (filas.length === 0) {
      return res
        .status(404)
        .json({ ok: false, mensaje: "Estancia no encontrada" });
    }

    return res.status(200).json({ ok: true, datos: filas[0] });
  } catch (error) {
    manejoErroresDB(res, error);
  }
};

const checkInEstancia = async (req, res) => {
  let conexion;
  try {
    const { ID_Huesped, ID_Reservacion, ID_Habitacion, ID_Empleado } =
      req.body || {};

    if (!ID_Huesped || !ID_Reservacion || !ID_Habitacion || !ID_Empleado) {
      return res.status(400).json({ ok: false, mensaje: "Faltan datos" });
    }

    const ahora = new Date().toLocaleString("sv-SE", {
      timeZone: "America/Tegucigalpa",
    });
    const hoy = ahora.slice(0, 10); // NUEVO

    conexion = await pool.getConnection();
    await conexion.beginTransaction();

    const [reservas] = await conexion.query(
      `SELECT Estado,
      (Fecha_Entrada_Esperada <= ? AND Fecha_Salida_Esperada > ?) AS EnFechas
       FROM Reservaciones WHERE ID_Reservacion = ? FOR UPDATE`,
      [hoy, hoy, ID_Reservacion],
    );

    if (reservas.length === 0) {
      await conexion.rollback();
      return res
        .status(404)
        .json({ ok: false, mensaje: "Reservación no encontrada" });
    }

    if (reservas[0].Estado !== 1 && reservas[0].Estado !== 2) {
      await conexion.rollback();
      return res.status(409).json({
        ok: false,
        mensaje: "La reservación no está activa para check-in",
      });
    }

    if (!reservas[0].EnFechas) {
      await conexion.rollback();
      return res.status(409).json({
        ok: false,
        mensaje: "Hoy está fuera de las fechas de la reservación",
      });
    }

    const [habitaciones] = await conexion.query(
      `SELECT h.ID_Habitacion, h.ID_Estado_Habitacion
       FROM Habitaciones h
       INNER JOIN Detalle_Reservacion dr ON h.ID_Habitacion = dr.ID_Habitacion
       WHERE h.ID_Habitacion = ? AND dr.ID_Reservacion = ?
       FOR UPDATE`,
      [ID_Habitacion, ID_Reservacion],
    );

    if (habitaciones.length === 0) {
      await conexion.rollback();
      return res.status(404).json({
        ok: false,
        mensaje: "La habitación no pertenece a esta reservación",
      });
    }

    if (
      habitaciones[0].ID_Estado_Habitacion !== 1 &&
      habitaciones[0].ID_Estado_Habitacion !== 2
    ) {
      await conexion.rollback();
      return res.status(409).json({
        ok: false,
        mensaje: "La habitación no está disponible para check-in",
      });
    }

    const [estancia] = await conexion.query(
      "SELECT ID_Estancia FROM Estancias WHERE ID_Reservacion = ? AND ID_Habitacion = ? FOR UPDATE",
      [ID_Reservacion, ID_Habitacion],
    );

    if (estancia.length > 0) {
      await conexion.rollback();
      return res.status(409).json({
        ok: false,
        mensaje: "Esta habitación ya tiene check-in en esta reservación",
      });
    }

    const [resultado] = await conexion.query(
      "INSERT INTO Estancias (ID_Huesped, ID_Reservacion, Fecha_Entrada, ID_Empleado, ID_Habitacion) VALUES (?, ?, ?, ?, ?)",
      [ID_Huesped, ID_Reservacion, ahora, ID_Empleado, ID_Habitacion],
    );

    // Los servicios reservados pendientes (Estado 1) pasan a ser consumos de esta estancia
    // para que se cobren en la factura; quedan como Realizados (Estado 2)
    const [serviciosCargados] = await conexion.query(
      `INSERT INTO Consumos_Huesped(ID_Estancia, ID_Servicio_Adicional, ID_Empleado, Fecha_Consumo, Cantidad_Consumo, Precio_Unitario, Total_Consumo)
       SELECT ?, ID_Servicio_Adicional, ?, ?, Cantidad, Precio_Unitario, Total_Servicio
       FROM Reservacion_Servicios WHERE ID_Reservacion = ? AND Estado = 1`,
      [resultado.insertId, ID_Empleado, ahora, ID_Reservacion],
    );

    await conexion.query(
      "UPDATE Reservacion_Servicios SET Estado = 2 WHERE ID_Reservacion = ? AND Estado = 1",
      [ID_Reservacion],
    );

    await conexion.query(
      "UPDATE Habitaciones SET ID_Estado_Habitacion = 3 WHERE ID_Habitacion = ?",
      [ID_Habitacion],
    );

    await conexion.query(
      "UPDATE Reservaciones SET Estado = 2 WHERE ID_Reservacion = ?",
      [ID_Reservacion],
    );

    await conexion.commit();
    return res.status(201).json({
      ok: true,
      mensaje:
        serviciosCargados.affectedRows > 0
          ? `Check-in completado. Se cargaron ${serviciosCargados.affectedRows} servicios reservados a la cuenta`
          : "Check-in completado",
      datos: { id: resultado.insertId },
    });
  } catch (error) {
    if (conexion) await conexion.rollback();
    if (error.code === "ER_NO_REFERENCED_ROW_2") {
      if (error.sqlMessage?.includes("FK_Estancia_Empleado")) {
        return res
          .status(400)
          .json({ ok: false, mensaje: "El empleado indicado no existe" });
      }
      if (error.sqlMessage?.includes("FK_Estancia_Huesped")) {
        return res
          .status(400)
          .json({ ok: false, mensaje: "El huésped indicado no existe" });
      }
      if (error.sqlMessage?.includes("FK_Estancia_Reservacion")) {
        return res
          .status(400)
          .json({ ok: false, mensaje: "La reservación indicada no existe" });
      }
      if (error.sqlMessage?.includes("FK_Estancia_Habitacion")) {
        return res
          .status(400)
          .json({ ok: false, mensaje: "La habitación indicada no existe" });
      }
    }
    manejoErroresDB(res, error);
  } finally {
    if (conexion) conexion.release();
  }
};

const checkOutEstancia = async (req, res) => {
  let conexion;
  try {
    const idEstancia = req.params.id;
    const ahora = new Date().toLocaleString("sv-SE", {
      timeZone: "America/Tegucigalpa",
    });

    conexion = await pool.getConnection();
    await conexion.beginTransaction();

    const [estancia] = await conexion.query(
      `SELECT e.ID_Estancia, e.ID_Habitacion, e.ID_Reservacion, e.Fecha_Salida,
              h.ID_Estado_Habitacion,
              r.Estado AS Estado_Reservacion
       FROM Estancias e
       INNER JOIN Habitaciones h ON e.ID_Habitacion = h.ID_Habitacion
       INNER JOIN Reservaciones r ON e.ID_Reservacion = r.ID_Reservacion
       WHERE e.ID_Estancia = ?
       FOR UPDATE`,
      [idEstancia],
    );

    if (estancia.length === 0) {
      await conexion.rollback();
      return res
        .status(404)
        .json({ ok: false, mensaje: "Estancia no encontrada" });
    }

    if (estancia[0].Fecha_Salida !== null) {
      await conexion.rollback();
      return res.status(409).json({
        ok: false,
        mensaje: "Esta estancia ya tiene check-out registrado",
      });
    }

    await conexion.query(
      "UPDATE Estancias SET Fecha_Salida = ? WHERE ID_Estancia = ?",
      [ahora, idEstancia],
    );

    await conexion.query(
      "UPDATE Habitaciones SET ID_Estado_Habitacion = 4 WHERE ID_Habitacion = ?",
      [estancia[0].ID_Habitacion],
    );

    const [pendientes] = await conexion.query(
      `SELECT dr.ID_Habitacion
       FROM Detalle_Reservacion dr
       LEFT JOIN Estancias e
       ON e.ID_Reservacion = dr.ID_Reservacion AND e.ID_Habitacion = dr.ID_Habitacion
       WHERE dr.ID_Reservacion = ? AND e.Fecha_Salida IS NULL`,
      [estancia[0].ID_Reservacion],
    );

    if (pendientes.length === 0) {
      await conexion.query(
        "UPDATE Reservaciones SET Estado = 3 WHERE ID_Reservacion = ?",
        [estancia[0].ID_Reservacion],
      );
    }

    await conexion.commit();
    return res.status(200).json({
      ok: true,
      mensaje: "Check-out completado",
      datos: { id: idEstancia },
    });
  } catch (error) {
    if (conexion) await conexion.rollback();
    if (error.code === "ER_NO_REFERENCED_ROW_2") {
      return res.status(400).json({
        ok: false,
        mensaje: "El estado de habitación indicado no existe",
      });
    }
    manejoErroresDB(res, error);
  } finally {
    if (conexion) conexion.release();
  }
};

const estanciasSinCheckout = async (req, res) => {
  try {
    const hoy = new Date().toLocaleDateString("en-CA", {
      timeZone: "America/Tegucigalpa",
    });

    const sql = `
      SELECT ve.*, r.Fecha_Salida_Esperada, r.Estado AS Estado_Reservacion
      FROM v_estancias_detalle ve
      INNER JOIN Reservaciones r ON r.ID_Reservacion = ve.ID_Reservacion
      WHERE ve.Fecha_Salida IS NULL
        AND r.Fecha_Salida_Esperada < ?
        AND r.Estado <> 4
      ORDER BY r.Fecha_Salida_Esperada ASC, ve.Numero_Habitacion ASC
    `;

    const [resultado] = await pool.query(sql, [hoy]);

    return res.status(200).json({
      ok: true,
      mensaje:
        resultado.length === 0
          ? "No hay estancias vencidas sin checkout"
          : "Estancias sin checkout obtenidas correctamente",
      datos: resultado,
    });
  } catch (error) {
    manejoErroresDB(res, error);
  }
};

module.exports = {
  listarEstancias,
  listarEstanciaPorId,
  checkInEstancia,
  checkOutEstancia,
  estanciasSinCheckout,
};
