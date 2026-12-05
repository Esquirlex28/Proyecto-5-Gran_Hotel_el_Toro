const pool = require("../config/db");
const manejoErroresDB = require("../utils/manejoErroresDB.js");

const obtenerCategoriasServicios = async (req, res) => {
  try {
    const [filas] = await pool.query("SELECT * FROM Categorias_Servicios");
    res.json({ ok: true, datos: filas });
  } catch (error) {
    manejoErroresDB(res, error);
  }
};

const obtenerCategoriaServicioPorId = async (req, res) => {
  try {
    const [filas] = await pool.query(
      "SELECT * FROM Categorias_Servicios WHERE ID_Categoria_Servicio = ?",
      [req.params.id],
    );
    if (filas.length === 0) {
      return res
        .status(404)
        .json({ ok: false, mensaje: "Categoría de servicio no encontrada" });
    }
    res.json({ ok: true, datos: filas[0] });
  } catch (error) {
    manejoErroresDB(res, error);
  }
};

const crearCategoriaServicio = async (req, res) => {
  try {
    const { Nombre_Categoria, Descripcion } = req.body || {};
    if (!Nombre_Categoria?.trim()) {
      return res.status(400).json({
        ok: false,
        mensaje: "El nombre de la categoría es obligatorio",
      });
    }

    const [resultado] = await pool.query(
      "INSERT INTO Categorias_Servicios (Nombre_Categoria, Descripcion) VALUES (?, ?)",
      [Nombre_Categoria.trim(), Descripcion?.trim() || null],
    );
    res.status(201).json({
      ok: true,
      mensaje: "Categoría de servicio registrada correctamente",
      id: resultado.insertId,
    });
  } catch (error) {
    manejoErroresDB(res, error);
  }
};

const editarCategoriaServicio = async (req, res) => {
  try {
    const { Nombre_Categoria, Descripcion, Estado } = req.body || {};
    if (!Nombre_Categoria?.trim()) {
      return res.status(400).json({
        ok: false,
        mensaje: "El nombre de la categoría es obligatorio",
      });
    }

    if (Estado != null && Number(Estado) !== 0 && Number(Estado) !== 1) {
      return res
        .status(400)
        .json({ ok: false, mensaje: "El estado debe ser 0 o 1" });
    }

    const [resultado] = await pool.query(
      "UPDATE Categorias_Servicios SET Nombre_Categoria = ?, Descripcion = ?, Estado = COALESCE(?, Estado) WHERE ID_Categoria_Servicio = ?",
      [
        Nombre_Categoria.trim(),
        Descripcion?.trim() || null,
        Estado == null ? null : Number(Estado),
        req.params.id,
      ],
    );

    if (resultado.affectedRows === 0) {
      return res
        .status(404)
        .json({ ok: false, mensaje: "Categoría de servicio no encontrada" });
    }
    res.json({
      ok: true,
      mensaje: "Categoría de servicio actualizada correctamente",
    });
  } catch (error) {
    manejoErroresDB(res, error);
  }
};

const eliminarCategoriaServicio = async (req, res) => {
  try {
    const [resultado] = await pool.query(
      "DELETE FROM Categorias_Servicios WHERE ID_Categoria_Servicio = ?",
      [req.params.id],
    );
    if (resultado.affectedRows === 0) {
      return res
        .status(404)
        .json({ ok: false, mensaje: "Categoría de servicio no encontrada" });
    }
    res.json({
      ok: true,
      mensaje: "Categoría de servicio eliminada correctamente",
    });
  } catch (error) {
    if (error.code === "ER_ROW_IS_REFERENCED_2") {
      if (error.sqlMessage?.includes("FK_Servicio_Categoria")) {
        return res.status(409).json({
          ok: false,
          mensaje:
            "No se puede eliminar la categoría porque tiene servicios adicionales asociados",
        });
      }
    }
    manejoErroresDB(res, error);
  }
};

module.exports = {
  obtenerCategoriasServicios,
  obtenerCategoriaServicioPorId,
  crearCategoriaServicio,
  editarCategoriaServicio,
  eliminarCategoriaServicio,
};
