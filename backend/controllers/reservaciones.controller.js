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
      idHuesped, idHuesped,
      estado, estado,
      idHabitacion, idHabitacion
    ]);

    return res.status(200).json({
      ok: true,
      mensaje: reservaciones.length === 0
        ? 'No se encontraron reservaciones con esos filtros'
        : 'Reservaciones obtenidas correctamente',
      data: reservaciones
    });
  } catch (error) {
    manejoErroresDB(res, error);
  }
};

const listarReservacionesporid = async (req, res) => {
  try {
    const [reservaciones] = await pool.query('SELECT * FROM v_reservaciones_detalle WHERE ID_Reservacion = ?',
        [req.params.id]);

    if (reservaciones.length === 0) {
      return res
        .status(404)
        .json({ ok: false, mensaje: "Reservacion no encontrada"});
    }

    return res.status(200).json({
      ok: true,data: reservaciones[0]
    });
  } catch (error) {
    manejoErroresDB(res, error);
  }
};



module.exports = {
    listarReservaciones,listarReservacionesporid
};