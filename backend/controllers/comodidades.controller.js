const pool = require("../config/db");
const manejoErroresDB = require("../utils/manejoErroresDB");

const obtenerComodidades = async (req, res) => {
  try {
    const [comodidades] = await pool.query(
      "SELECT * FROM Catalogo_Comodidades",
    );
    res.json({ ok: true, datos: comodidades });
  } catch (error) {
    manejoErroresDB(res, error);
  }
};

const obtenerComodidadPorId = async (req, res) => {
  try {
    const [filas] = await pool.query(
      "SELECT * FROM Catalogo_Comodidades WHERE ID_Comodidad = ?",
      [req.params.id],
    );
    if (filas.length === 0) {
      return res
        .status(404)
        .json({ ok: false, mensaje: "Comodidad no encontrada" });
    }
    res.json({ ok: true, datos: filas[0] });
  } catch (error) {
    manejoErroresDB(res, error);
  }
};

const crearComodidad = async (req, res) => {
  try {
    const { Nombre_Comodidad } = req.body || {};
    if (!Nombre_Comodidad?.trim()) {
      return res.status(400).json({
        ok: false,
        mensaje: "El nombre de la comodidad es obligatorio",
      });
    }

    const [resultado] = await pool.query(
      "INSERT INTO Catalogo_Comodidades (Nombre_Comodidad) VALUES (?)",
      [Nombre_Comodidad.trim()],
    );

    res.status(201).json({
      ok: true,
      mensaje: "Comodidad creada correctamente",
      id: resultado.insertId,
    });
  } catch (error) {
    manejoErroresDB(res, error);
  }
};

const editarComodidad = async (req, res) => {
  try {
    const { Nombre_Comodidad, Estado } = req.body || {};
    if (!Nombre_Comodidad?.trim()) {
      return res.status(400).json({
        ok: false,
        mensaje: "El nombre de la comodidad es obligatorio",
      });
    }

    if (Estado === undefined || Estado === null) {
      return res
        .status(400)
        .json({ ok: false, mensaje: "El estado es inválido" });
    }

    if (Number(Estado) !== 0 && Number(Estado) !== 1) {
      return res
        .status(400)
        .json({ ok: false, mensaje: "El estado debe ser 0 o 1" });
    }

    const [resultado] = await pool.query(
      "UPDATE Catalogo_Comodidades SET Nombre_Comodidad = ?, Estado = ? WHERE ID_Comodidad = ?",
      [Nombre_Comodidad.trim(),Number(Estado), req.params.id],
    );
    if (resultado.affectedRows === 0) {
      return res
        .status(404)
        .json({ ok: false, mensaje: "Comodidad no encontrada" });
    }
    res.json({ ok: true, mensaje: "Comodidad actualizada correctamente" });
  } catch (error) {
    manejoErroresDB(res, error);
  }
};

const eliminarComodidad = async (req, res) => {
  try {
    const [resultado] = await pool.query(
      "DELETE FROM Catalogo_Comodidades WHERE ID_Comodidad = ?",
      [req.params.id],
    );
    if (resultado.affectedRows === 0) {
      return res
        .status(404)
        .json({ ok: false, mensaje: "Comodidad no encontrada" });
    }
    res.json({
      ok: true,
      mensaje: "Comodidad eliminada correctamente",
    });
  } catch (error) {
    if (error.code === "ER_ROW_IS_REFERENCED_2") {
      return res.status(409).json({
        ok: false,
        mensaje:
          "No se puede eliminar la comodidad porque está asignada a un tipo de habitación",
      });
    }
    manejoErroresDB(res, error);
  }
};

const cambiarEstadoComodidad = async (req, res) => {
  try {
    const { Estado } = req.body || {};
    if (Estado === undefined) {
      return res
        .status(400)
        .json({ ok: false, mensaje: "El estado es invalido" });
    }

    if (Number(Estado) !== 0 && Number(Estado) !== 1) {
      return res
        .status(400)
        .json({ ok: false, mensaje: "El estado debe ser 0 o 1" });
    }

    const [resultado] = await pool.query(
      "UPDATE Catalogo_Comodidades SET Estado = ? WHERE ID_Comodidad = ?",
      [Number(Estado), req.params.id],
    );

    if (resultado.affectedRows === 0) {
      return res
        .status(404)
        .json({ ok: false, mensaje: "Comodidad no encontrada" });
    }

    res.json({
      ok: true,
      mensaje: "Estado de la comodidad actualizado correctamente",
    });
  } catch (error) {
    manejoErroresDB(res, error);
  }
};

module.exports = {
  obtenerComodidades,
  obtenerComodidadPorId,
  crearComodidad,
  editarComodidad,
  eliminarComodidad,
  cambiarEstadoComodidad,
};
