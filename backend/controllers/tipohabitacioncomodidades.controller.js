const pool = require("../config/db");
const manejoErroresDB = require("../utils/manejoErroresDB");

const obtenerComodidadesPorTipo = async (req, res) => {
  try {
    const { idTipo } = req.params;

    const [filas] = await pool.query(
      "SELECT * FROM v_comodidades_tipo WHERE ID_Tipo_Habitacion = ?",
      [idTipo],
    );
    if (filas.length === 0) {
      return res.json({
        ok: true,
        datos: [],
        mensaje: "Este tipo de habitacion no tiene comodidades registradas",
      });
    }

    res.json({ ok: true, datos: filas });
  } catch (error) {
    manejoErroresDB(res, error);
  }
};

const agregarComodidad = async (req, res) => {
  try {
    const { ID_Tipo_Habitacion, ID_Comodidad, Observaciones } = req.body || {};
    if (!ID_Tipo_Habitacion) {
      return res
        .status(400)
        .json({ ok: false, mensaje: "El tipo de habitacion es obligatorio" });
    }

    if (!ID_Comodidad) {
      return res
        .status(400)
        .json({ ok: false, mensaje: "La comodidad es obligatoria" });
    }

    const [existente] = await pool.query(
      "SELECT ID_Tipo_Habitacion_Comodidad FROM Tipo_Habitacion_Comodidades WHERE ID_Tipo_Habitacion = ? AND ID_Comodidad = ?",
      [ID_Tipo_Habitacion, ID_Comodidad],
    );
    if (existente.length > 0) {
      return res.status(409).json({
        ok: false,
        mensaje: "Esta comodidad ya está asignada a este tipo de habitación",
      });
    }

    const [resultado] = await pool.query(
      "INSERT INTO Tipo_Habitacion_Comodidades (ID_Tipo_Habitacion, ID_Comodidad, Observaciones) VALUES(?,?,?)",
      [ID_Tipo_Habitacion, ID_Comodidad, Observaciones?.trim() || null],
    );
    res.status(201).json({
      ok: true,
      mensaje: "Comodidad agregada correctamente",
      id: resultado.insertId,
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        ok: false,
        mensaje: "Esta comodidad ya está asignada a este tipo de habitación",
      });
    }
    if (error.code === "ER_NO_REFERENCED_ROW_2") {
      if (error.sqlMessage?.includes("FK_Tipo_Habitacion_Comodidad")) {
        return res.status(400).json({
          ok: false,
          mensaje: "El tipo de habitación indicado no existe",
        });
      }
      if (error.sqlMessage?.includes("FK_Comodidad")) {
        return res
          .status(400)
          .json({ ok: false, mensaje: "La comodidad indicada no existe" });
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

const quitarComodidad = async (req, res) => {
  try {
    const [resultado] = await pool.query(
      "DELETE FROM Tipo_Habitacion_Comodidades WHERE ID_Tipo_Habitacion_Comodidad = ?",
      [req.params.id],
    );

    if (resultado.affectedRows === 0) {
      return res.status(404).json({
        ok: false,
        mensaje: "No se encontró el registro para eliminar",
      });
    }

    res.json({
      ok: true,
      mensaje: "Comodidad quitada correctamente",
    });
  } catch (error) {
    manejoErroresDB(res, error);
  }
};

module.exports = {
  obtenerComodidadesPorTipo,
  agregarComodidad,
  quitarComodidad,
};