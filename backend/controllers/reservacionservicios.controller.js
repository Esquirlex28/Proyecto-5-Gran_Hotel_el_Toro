const pool = require("../config/db");
const manejoErroresDB = require("../utils/manejoErroresDB.js");

const obtenerReservacionServicios = async (req, res) => {
  try {
    const [filas] = await pool.query(
      `SELECT rs.ID_Reservacion_Servicio,
              rs.ID_Reservacion,
              r.Codigo_Reservacion,
              rs.ID_Servicio_Adicional,
              s.Codigo_Servicio,
              s.Nombre_servicio,
              c.Nombre_Categoria,
              rs.Fecha_Servicio,
              rs.Cantidad,
              rs.Precio_Unitario,
              rs.Total_Servicio,
              rs.Estado
       FROM Reservacion_Servicios rs
       INNER JOIN Reservaciones r ON r.ID_Reservacion = rs.ID_Reservacion
       INNER JOIN Servicios_Adicionales s ON s.ID_Servicio_Adicional = rs.ID_Servicio_Adicional
       INNER JOIN Categorias_Servicios c ON c.ID_Categoria_Servicio = s.ID_Categoria
       ORDER BY rs.Fecha_Servicio DESC`,
    );
    res.json({ ok: true, datos: filas });
  } catch (error) {
    manejoErroresDB(res, error);
  }
};

const obtenerServiciosPorReservacion = async (req, res) => {
  try {
    const [filas] = await pool.query(
      `SELECT rs.ID_Reservacion_Servicio,
              rs.ID_Reservacion,
              r.Codigo_Reservacion,
              rs.ID_Servicio_Adicional,
              s.Codigo_Servicio,
              s.Nombre_servicio,
              c.Nombre_Categoria,
              rs.Fecha_Servicio,
              rs.Cantidad,
              rs.Precio_Unitario,
              rs.Total_Servicio,
              rs.Estado
       FROM Reservacion_Servicios rs
       INNER JOIN Reservaciones r ON r.ID_Reservacion = rs.ID_Reservacion
       INNER JOIN Servicios_Adicionales s ON s.ID_Servicio_Adicional = rs.ID_Servicio_Adicional
       INNER JOIN Categorias_Servicios c ON c.ID_Categoria_Servicio = s.ID_Categoria
       WHERE rs.ID_Reservacion = ?
       ORDER BY rs.Fecha_Servicio DESC`,
      [req.params.idReservacion],
    );
    res.json({ ok: true, datos: filas });
  } catch (error) {
    manejoErroresDB(res, error);
  }
};

const crearServicioReservacion = async (req, res) => {
  try {
    const { ID_Servicio_Adicional, Cantidad, ID_Reservacion } = req.body;
    if (!ID_Servicio_Adicional || !ID_Reservacion || Cantidad === undefined) {
      return res.status(400).json({ ok: false, mensaje: "Faltan datos" });
    }

    if (!Number.isInteger(Number(Cantidad)) || Number(Cantidad) <= 0) {
      return res.status(400).json({
        ok: false,
        mensaje: "La cantidad del servicio debe ser mayor a 0",
      });
    }

    const [servicios] = await pool.query(
      `SELECT s.Nombre_servicio, s.Precio_Unitario, s.ID_Categoria, c.Estado AS Estado_Categoria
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

    const categoriasSoloConsumo = [2, 4, 5];
    if (categoriasSoloConsumo.includes(servicios[0].ID_Categoria)) {
      return res.status(409).json({
        ok: false,
        mensaje:
          "Los servicios de Bar, Minibar y Lavandería solo se registran como consumo durante la estancia",
      });
    }

    const [reservacion] = await pool.query(
      "SELECT ID_Reservacion, Estado FROM Reservaciones WHERE ID_Reservacion = ?",
      [ID_Reservacion],
    );
    if (reservacion.length === 0) {
      return res
        .status(404)
        .json({ ok: false, mensaje: "Reservación no encontrada" });
    }

    if (reservacion[0].Estado !== 1) {
      return res.status(409).json({
        ok: false,
        mensaje:
          "Solo se pueden agregar servicios a reservaciones confirmadas; si ya está en curso, en un consumo",
      });
    }

    const precioUnitario = Number(servicios[0].Precio_Unitario);
    const totalServicio = Number((Number(Cantidad) * precioUnitario).toFixed(2));

    const [resultado] = await pool.query(
      "INSERT INTO Reservacion_Servicios (ID_Reservacion, ID_Servicio_Adicional, Cantidad, Precio_Unitario, Total_Servicio) VALUES (?, ?, ?, ?, ?)",
      [
        ID_Reservacion,
        ID_Servicio_Adicional,
        Cantidad,
        precioUnitario,
        totalServicio,
      ],
    );

    return res.status(201).json({
      ok: true,
      mensaje: "Servicio agregado a la reservación",
      datos: {
        ID_Reservacion_Servicio: resultado.insertId,
        Precio_Unitario: precioUnitario,
        Total_Servicio: totalServicio,
      },
    });
  } catch (error) {
    if (error.code === "ER_NO_REFERENCED_ROW_2") {
      if (error.sqlMessage?.includes("FK_ResServicio_Reservacion")) {
        return res
          .status(400)
          .json({ ok: false, mensaje: "La reservación indicada no existe" });
      }
      if (error.sqlMessage?.includes("FK_ResServicio_Servicio")) {
        return res.status(400).json({
          ok: false,
          mensaje: "El servicio adicional indicado no existe",
        });
      }
    }
    if (error.code === "ER_CHECK_CONSTRAINT_VIOLATED") {
      if (error.sqlMessage?.includes("CK_ResServicio_Valores")) {
        return res.status(400).json({
          ok: false,
          mensaje:
            "La cantidad, el precio unitario y el total deben ser mayores a 0",
        });
      }
    }
    manejoErroresDB(res, error);
  }
};

const editarServicioReservacion = async (req, res) => {
  try {
    const { Cantidad } = req.body;
    if (Cantidad === undefined) {
      return res
        .status(400)
        .json({ ok: false, mensaje: "La cantidad es obligatoria" });
    }

    if (!Number.isInteger(Number(Cantidad)) || Number(Cantidad) <= 0) {
      return res.status(400).json({
        ok: false,
        mensaje: "La cantidad del servicio debe ser mayor a 0",
      });
    }

    const [registros] = await pool.query(
      `SELECT rs.ID_Reservacion_Servicio, rs.Precio_Unitario, r.Estado AS Estado_Reservacion
       FROM Reservacion_Servicios rs
       INNER JOIN Reservaciones r ON r.ID_Reservacion = rs.ID_Reservacion
       WHERE rs.ID_Reservacion_Servicio = ?`,
      [req.params.id],
    );
    if (registros.length === 0) {
      return res.status(404).json({
        ok: false,
        mensaje: "Servicio de reservación no encontrado",
      });
    }

    if (registros[0].Estado_Reservacion !== 1) {
      return res.status(409).json({
        ok: false,
        mensaje:
          "Solo se pueden editar servicios de reservaciones confirmadas",
      });
    }

    const precioUnitario = Number(registros[0].Precio_Unitario);
    const totalServicio = Number((Number(Cantidad) * precioUnitario).toFixed(2));

    await pool.query(
      "UPDATE Reservacion_Servicios SET Cantidad = ?, Total_Servicio = ? WHERE ID_Reservacion_Servicio = ?",
      [Cantidad, totalServicio, req.params.id],
    );

    res.json({
      ok: true,
      mensaje: "Servicio de reservación actualizado correctamente",
      datos: {
        Cantidad: Number(Cantidad),
        Precio_Unitario: precioUnitario,
        Total_Servicio: totalServicio,
      },
    });
  } catch (error) {
    if (error.code === "ER_CHECK_CONSTRAINT_VIOLATED") {
      if (error.sqlMessage?.includes("CK_ResServicio_Valores")) {
        return res.status(400).json({
          ok: false,
          mensaje:
            "La cantidad, el precio unitario y el total deben ser mayores a 0",
        });
      }
    }
    manejoErroresDB(res, error);
  }
};

const eliminarServicioReservacion = async (req, res) => {
  try {
    const [registros] = await pool.query(
      `SELECT rs.ID_Reservacion_Servicio, r.Estado AS Estado_Reservacion
       FROM Reservacion_Servicios rs
       INNER JOIN Reservaciones r ON r.ID_Reservacion = rs.ID_Reservacion
       WHERE rs.ID_Reservacion_Servicio = ?`,
      [req.params.id],
    );
    if (registros.length === 0) {
      return res.status(404).json({
        ok: false,
        mensaje: "Servicio de reservación no encontrado",
      });
    }

    if (registros[0].Estado_Reservacion !== 1) {
      return res.status(409).json({
        ok: false,
        mensaje:
          "Solo se pueden eliminar servicios de reservaciones confirmadas",
      });
    }

    await pool.query(
      "DELETE FROM Reservacion_Servicios WHERE ID_Reservacion_Servicio = ?",
      [req.params.id],
    );

    res.json({
      ok: true,
      mensaje: "Servicio eliminado de la reservación correctamente",
    });
  } catch (error) {
    manejoErroresDB(res, error);
  }
};

module.exports = {
  obtenerReservacionServicios,
  obtenerServiciosPorReservacion,
  crearServicioReservacion,
  editarServicioReservacion,
  eliminarServicioReservacion
};