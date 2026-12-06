const pool = require("../config/db");
const manejoErroresDB = require("../utils/manejoErroresDB.js");

const sql = `SELECT s.ID_Servicio_Adicional, s.Codigo_Servicio, s.Nombre_servicio,
              s.ID_Categoria, c.Nombre_Categoria, s.Precio_Unitario
       FROM Servicios_Adicionales s
       INNER JOIN Categorias_Servicios c ON c.ID_Categoria_Servicio = s.ID_Categoria`;

const obtenerServiciosAdicionales = async (req, res) => {
  try {
    const [filas] = await pool.query(
      `${sql} ORDER BY c.Nombre_Categoria, s.Nombre_servicio`,
    );
    res.json({ ok: true, datos: filas });
  } catch (error) {
    manejoErroresDB(res, error);
  }
};

const obtenerServiciosPrereservables = async (req, res) => {
  try {
    const [filas] = await pool.query(
      `${sql}
       WHERE c.Estado = 1 AND s.ID_Categoria NOT IN (2, 4, 5)
       ORDER BY c.Nombre_Categoria, s.Nombre_servicio`,
    );
    res.json({ ok: true, datos: filas });
  } catch (error) {
    manejoErroresDB(res, error);
  }
};

const obtenerServicioAdicionalPorId = async (req, res) => {
  try {
    const [filas] = await pool.query(
      `${sql} WHERE s.ID_Servicio_Adicional = ?`,
      [req.params.id],
    );
    if (filas.length === 0) {
      return res
        .status(404)
        .json({ ok: false, mensaje: "Servicio adicional no encontrado" });
    }
    res.json({ ok: true, datos: filas[0] });
  } catch (error) {
    manejoErroresDB(res, error);
  }
};

const crearServiciosAdicionales = async (req, res) => {
  let conexion;
  try {
    const { Nombre_servicio, ID_Categoria, Precio_Unitario } = req.body || {};
    if (
      !Nombre_servicio?.trim() ||
      !ID_Categoria ||
      Precio_Unitario === undefined ||
      Precio_Unitario === null ||
      String(Precio_Unitario).trim() === ""
    ) {
      return res.status(400).json({ ok: false, mensaje: "Faltan datos" });
    }

    const precio = Number(Precio_Unitario);
    if (!Number.isFinite(precio) || precio <= 0) {
      return res
        .status(400)
        .json({ ok: false, mensaje: "El precio unitario debe ser mayor a 0" });
    }

    conexion = await pool.getConnection();
    await conexion.beginTransaction();

    const [categorias] = await conexion.query(
      "SELECT ID_Categoria_Servicio FROM Categorias_Servicios WHERE ID_Categoria_Servicio = ?",
      [ID_Categoria],
    );
    if (categorias.length === 0) {
      await conexion.rollback();
      return res
        .status(404)
        .json({ ok: false, mensaje: "Categoría no encontrada" });
    }

    const temporal = Date.now().toString();
    const [resultado] = await conexion.query(
      "INSERT INTO Servicios_Adicionales (Codigo_Servicio, Nombre_servicio, ID_Categoria, Precio_Unitario) VALUES (?, ?, ?, ?)",
      [temporal, Nombre_servicio.trim(), ID_Categoria, precio],
    );

    const idServicio = resultado.insertId;
    const codigo = `SRV-${String(idServicio).padStart(3, "0")}`;
    await conexion.query(
      "UPDATE Servicios_Adicionales SET Codigo_Servicio = ? WHERE ID_Servicio_Adicional = ?",
      [codigo, idServicio],
    );

    await conexion.commit();
    return res.status(201).json({
      ok: true,
      mensaje: "Servicio creado",
      datos: { ID_Servicio_Adicional: idServicio, Codigo_Servicio: codigo },
    });
  } catch (error) {
    if (conexion) await conexion.rollback();
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        ok: false,
        mensaje: "Ya existe un servicio adicional con ese código",
      });
    }
    if (error.code === "ER_CHECK_CONSTRAINT_VIOLATED") {
      if (error.sqlMessage?.includes("CK_Costo_Valido")) {
        return res
          .status(400)
          .json({ ok: false, mensaje: "El precio unitario debe ser mayor a 0" });
      }
    }
    if (error.code === "ER_NO_REFERENCED_ROW_2") {
      if (error.sqlMessage?.includes("FK_Servicio_Categoria")) {
        return res
          .status(400)
          .json({ ok: false, mensaje: "La categoría indicada no existe" });
      }
    }
    if (error.code === "ER_DATA_TOO_LONG") {
      return res.status(400).json({
        ok: false,
        mensaje: "Uno de los campos supera el límite de caracteres permitido",
      });
    }
    manejoErroresDB(res, error);
  } finally {
    if (conexion) conexion.release();
  }
};

const editarServicioAdicional = async (req, res) => {
  try {
    const { Nombre_servicio, ID_Categoria, Precio_Unitario } = req.body || {};
    if (
      !Nombre_servicio?.trim() ||
      !ID_Categoria ||
      Precio_Unitario === undefined ||
      Precio_Unitario === null ||
      String(Precio_Unitario).trim() === ""
    ) {
      return res
        .status(400)
        .json({ ok: false, mensaje: "Todos los campos son obligatorios" });
    }

    const precio = Number(Precio_Unitario);
    if (!Number.isFinite(precio) || precio <= 0) {
      return res
        .status(400)
        .json({ ok: false, mensaje: "El precio unitario debe ser mayor a 0" });
    }

    const [resultado] = await pool.query(
      `UPDATE Servicios_Adicionales
       SET Nombre_servicio = ?, ID_Categoria = ?, Precio_Unitario = ?
       WHERE ID_Servicio_Adicional = ?`,
      [Nombre_servicio.trim(), ID_Categoria, precio, req.params.id],
    );
    if (resultado.affectedRows === 0) {
      return res
        .status(404)
        .json({ ok: false, mensaje: "Servicio adicional no encontrado" });
    }
    res.json({
      ok: true,
      mensaje: "Servicio adicional actualizado correctamente",
    });
  } catch (error) {
    if (error.code === "ER_CHECK_CONSTRAINT_VIOLATED") {
      if (error.sqlMessage?.includes("CK_Costo_Valido")) {
        return res
          .status(400)
          .json({ ok: false, mensaje: "El precio unitario debe ser mayor a 0" });
      }
    }
    if (error.code === "ER_NO_REFERENCED_ROW_2") {
      if (error.sqlMessage?.includes("FK_Servicio_Categoria")) {
        return res
          .status(400)
          .json({ ok: false, mensaje: "La categoría indicada no existe" });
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

const eliminarServicioAdicional = async (req, res) => {
  try {
    const [resultado] = await pool.query(
      "DELETE FROM Servicios_Adicionales WHERE ID_Servicio_Adicional = ?",
      [req.params.id],
    );
    if (resultado.affectedRows === 0) {
      return res
        .status(404)
        .json({ ok: false, mensaje: "Servicio adicional no encontrado" });
    }
    res.json({
      ok: true,
      mensaje: "Servicio adicional eliminado correctamente",
    });
  } catch (error) {
    if (error.code === "ER_ROW_IS_REFERENCED_2") {
      if (error.sqlMessage?.includes("FK_ResServicio_Servicio")) {
        return res.status(409).json({
          ok: false,
          mensaje:
            "No se puede eliminar el servicio porque está asociado a una reservación",
        });
      }
      if (error.sqlMessage?.includes("FK_Consumo_Servicio")) {
        return res.status(409).json({
          ok: false,
          mensaje:
            "No se puede eliminar el servicio porque tiene consumos registrados",
        });
      }
    }
    manejoErroresDB(res, error);
  }
};

module.exports = {
  obtenerServiciosAdicionales,
  obtenerServiciosPrereservables,
  obtenerServicioAdicionalPorId,
  crearServiciosAdicionales,
  editarServicioAdicional,
  eliminarServicioAdicional,
};