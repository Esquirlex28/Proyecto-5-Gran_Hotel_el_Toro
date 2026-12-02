const pool = require("../config/db");
const manejoErroresDB = require("../utils/manejoErroresDB.js");

const sql = `
  SELECT ch.ID_Consumo,
         ch.ID_Estancia,
         e.ID_Reservacion,
         r.Codigo_Reservacion,
         e.ID_Habitacion,
         h.Numero_Habitacion,
         ch.ID_Servicio_Adicional,
         s.Codigo_Servicio,
         s.Nombre_servicio,
         c.Nombre_Categoria,
         ch.ID_Empleado,
         ch.Fecha_Consumo,
         ch.Cantidad_Consumo,
         ch.Precio_Unitario,
         ch.Total_Consumo,
         ch.Estado
  FROM Consumos_Huesped ch
  INNER JOIN Estancias e ON e.ID_Estancia = ch.ID_Estancia
  INNER JOIN Reservaciones r ON r.ID_Reservacion = e.ID_Reservacion
  INNER JOIN Habitaciones h ON h.ID_Habitacion = e.ID_Habitacion
  INNER JOIN Servicios_Adicionales s ON s.ID_Servicio_Adicional = ch.ID_Servicio_Adicional
  INNER JOIN Categorias_Servicios c ON c.ID_Categoria_Servicio = s.ID_Categoria
`;

const obtenerConsumos = async (req, res) => {
  try {
    const [filas] = await pool.query(
      `${sql} ORDER BY ch.Fecha_Consumo DESC`,
    );
    res.json({ ok: true, datos: filas });
  } catch (error) {
    manejoErroresDB(res, error);
  }
};

const obtenerConsumosPorEstancia = async (req, res) => {
  try {
    const [filas] = await pool.query(
      `${sql} WHERE ch.ID_Estancia = ? ORDER BY ch.Fecha_Consumo DESC`,
      [req.params.idEstancia],
    );
    res.json({ ok: true, datos: filas });
  } catch (error) {
    manejoErroresDB(res, error);
  }
};

const obtenerConsumosPorHabitacion = async (req, res) => {
  try {
    const [filas] = await pool.query(
      `${sql} WHERE e.ID_Habitacion = ? AND e.Fecha_Salida IS NULL ORDER BY ch.Fecha_Consumo DESC`,
      [req.params.idHabitacion],
    );
    res.json({ ok: true, datos: filas });
  } catch (error) {
    manejoErroresDB(res, error);
  }
};

const obtenerConsumosPorReservacion = async (req, res) => {
  try {
    const [filas] = await pool.query(
      `${sql} WHERE e.ID_Reservacion = ? ORDER BY ch.Fecha_Consumo DESC`,
      [req.params.idReservacion],
    );
    res.json({ ok: true, datos: filas });
  } catch (error) {
    manejoErroresDB(res, error);
  }
};

const obtenerConsumoPorId = async (req, res) => {
  try {
    const [filas] = await pool.query(
      `${sql} WHERE ch.ID_Consumo = ?`,
      [req.params.id],
    );
    if (filas.length === 0) {
      return res
        .status(404)
        .json({ ok: false, mensaje: "Consumo no encontrado" });
    }
    res.json({ ok: true, datos: filas[0] });
  } catch (error) {
    manejoErroresDB(res, error);
  }
};

const crearConsumo = async (req, res) => {
  try {
    const {
      ID_Estancia,
      ID_Servicio_Adicional,
      ID_Empleado,
      Cantidad_Consumo,
    } = req.body;

    if (
      !ID_Estancia ||
      !ID_Servicio_Adicional ||
      !ID_Empleado ||
      Cantidad_Consumo === undefined
    ) {
      return res.status(400).json({ ok: false, mensaje: "Faltan datos" });
    }

    if (
      !Number.isInteger(Number(Cantidad_Consumo)) ||
      Number(Cantidad_Consumo) <= 0
    ) {
      return res.status(400).json({
        ok: false,
        mensaje: "La cantidad del consumo debe ser un número entero mayor a 0",
      });
    }

    const [estancias] = await pool.query(
      "SELECT ID_Estancia, Fecha_Salida FROM Estancias WHERE ID_Estancia = ?",
      [ID_Estancia],
    );
    if (estancias.length === 0) {
      return res
        .status(404)
        .json({ ok: false, mensaje: "Estancia no encontrada" });
    }

    if (estancias[0].Fecha_Salida !== null) {
      return res.status(409).json({
        ok: false,
        mensaje:
          "No se pueden registrar consumos en una estancia ya finalizada",
      });
    }

    const [servicios] = await pool.query(
      `SELECT s.Nombre_servicio, s.Precio_Unitario, c.Estado AS Estado_Categoria
       FROM Servicios_Adicionales s
       INNER JOIN Categorias_Servicios c ON c.ID_Categoria_Servicio = s.ID_Categoria
       WHERE s.ID_Servicio_Adicional = ?`,
      [ID_Servicio_Adicional],
    );
    if (servicios.length === 0) {
      return res
        .status(404)
        .json({ ok: false, mensaje: "Servicio no encontrado" });
    }

    if (servicios[0].Estado_Categoria !== 1) {
      return res.status(409).json({
        ok: false,
        mensaje: "La categoría de este servicio no está activa",
      });
    }

    const precioUnitario = Number(servicios[0].Precio_Unitario);
    const totalConsumo = Number(
      (Number(Cantidad_Consumo) * precioUnitario).toFixed(2),
    );

    const [resultado] = await pool.query(
      `INSERT INTO Consumos_Huesped
       (ID_Estancia, ID_Servicio_Adicional, ID_Empleado, Cantidad_Consumo, Precio_Unitario, Total_Consumo)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        ID_Estancia,
        ID_Servicio_Adicional,
        ID_Empleado,
        Number(Cantidad_Consumo),
        precioUnitario,
        totalConsumo,
      ],
    );

    return res.status(201).json({
      ok: true,
      mensaje: "Consumo registrado correctamente",
      datos: {
        ID_Consumo: resultado.insertId,
        Precio_Unitario: precioUnitario,
        Total_Consumo: totalConsumo,
      },
    });
  } catch (error) {
    if (error.code === "ER_NO_REFERENCED_ROW_2") {
      if (error.sqlMessage?.includes("ID_Estancia")) {
        return res
          .status(400)
          .json({ ok: false, mensaje: "La estancia indicada no existe" });
      }
      if (error.sqlMessage?.includes("ID_Servicio_Adicional")) {
        return res
          .status(400)
          .json({ ok: false, mensaje: "El servicio adicional indicado no existe" });
      }
      if (error.sqlMessage?.includes("ID_Empleado")) {
        return res
          .status(400)
          .json({ ok: false, mensaje: "El empleado indicado no existe" });
      }
    }
    if (error.code === "ER_CHECK_CONSTRAINT_VIOLATED") {
      return res.status(400).json({
        ok: false,
        mensaje:
          "La cantidad, el precio unitario y el total deben ser mayores a 0",
      });
    }
    manejoErroresDB(res, error);
  }
};

const editarConsumo = async (req, res) => {
  try {
    const { Cantidad_Consumo } = req.body;
    if (Cantidad_Consumo === undefined) {
      return res
        .status(400)
        .json({ ok: false, mensaje: "La cantidad es obligatoria" });
    }

    if (
      !Number.isInteger(Number(Cantidad_Consumo)) ||
      Number(Cantidad_Consumo) <= 0
    ) {
      return res.status(400).json({
        ok: false,
        mensaje: "La cantidad del consumo debe ser un número entero mayor a 0",
      });
    }

    const [registros] = await pool.query(
      `SELECT ch.ID_Consumo, ch.Precio_Unitario, ch.Estado, e.Fecha_Salida
       FROM Consumos_Huesped ch
       INNER JOIN Estancias e ON e.ID_Estancia = ch.ID_Estancia
       WHERE ch.ID_Consumo = ?`,
      [req.params.id],
    );
    if (registros.length === 0) {
      return res
        .status(404)
        .json({ ok: false, mensaje: "Consumo no encontrado" });
    }

    if (registros[0].Fecha_Salida !== null || registros[0].Estado !== 1) {
      return res.status(409).json({
        ok: false,
        mensaje:
          "Solo se pueden editar consumos pendientes de estancias activas",
      });
    }

    const precioUnitario = Number(registros[0].Precio_Unitario);
    const totalConsumo = Number(
      (Number(Cantidad_Consumo) * precioUnitario).toFixed(2),
    );

    await pool.query(
      "UPDATE Consumos_Huesped SET Cantidad_Consumo = ?, Total_Consumo = ? WHERE ID_Consumo = ?",
      [Number(Cantidad_Consumo), totalConsumo, req.params.id],
    );

    res.json({
      ok: true,
      mensaje: "Consumo actualizado correctamente",
      datos: {
        Cantidad_Consumo: Number(Cantidad_Consumo),
        Precio_Unitario: precioUnitario,
        Total_Consumo: totalConsumo,
      },
    });
  } catch (error) {
    manejoErroresDB(res, error);
  }
};

const eliminarConsumo = async (req, res) => {
  try {
    const [registros] = await pool.query(
      `SELECT ch.ID_Consumo, ch.Estado, e.Fecha_Salida
       FROM Consumos_Huesped ch
       INNER JOIN Estancias e ON e.ID_Estancia = ch.ID_Estancia
       WHERE ch.ID_Consumo = ?`,
      [req.params.id],
    );
    if (registros.length === 0) {
      return res
        .status(404)
        .json({ ok: false, mensaje: "Consumo no encontrado" });
    }

    if (registros[0].Fecha_Salida !== null || registros[0].Estado !== 1) {
      return res.status(409).json({
        ok: false,
        mensaje:
          "Solo se pueden eliminar consumos pendientes de estancias activas",
      });
    }

    await pool.query("DELETE FROM Consumos_Huesped WHERE ID_Consumo = ?", [
      req.params.id,
    ]);

    res.json({ ok: true, mensaje: "Consumo eliminado correctamente" });
  } catch (error) {
    if (error.code === "ER_ROW_IS_REFERENCED_2") {
      return res.status(409).json({
        ok: false,
        mensaje:
          "No se puede eliminar el consumo porque ya está asociado a una factura",
      });
    }
    manejoErroresDB(res, error);
  }
};

module.exports = {
  obtenerConsumos,
  obtenerConsumosPorEstancia,
  obtenerConsumosPorHabitacion,
  obtenerConsumosPorReservacion,
  obtenerConsumoPorId,
  crearConsumo,
  editarConsumo,
  eliminarConsumo,
};