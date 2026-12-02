const pool = require("../config/db");
const manejoErroresDB = require("../utils/manejoErroresDB");

// Porcentaje de ocupación del mes por tipo de habitación
// GET /dashboard/ocupacion?anio=2026&mes=12  (sin parámetros usa el mes actual)
const obtenerOcupacionMensual = async (req, res) => {
  try {
    const hoy = new Date();
    const anio = Number(req.query.anio) || hoy.getFullYear();
    const mes = Number(req.query.mes) || hoy.getMonth() + 1;

    const [filas] = await pool.query(
      `SELECT t.Nombre_Tipo,
              COUNT(DISTINCT h.ID_Habitacion) AS Habitaciones,
              COALESCE(SUM(DATEDIFF(e.Fecha_Salida, e.Fecha_Entrada)), 0) AS Noches_Ocupadas,
              ROUND(COALESCE(SUM(DATEDIFF(e.Fecha_Salida, e.Fecha_Entrada)), 0)
                    / (COUNT(DISTINCT h.ID_Habitacion) * DAY(LAST_DAY(CONCAT(?, '-', ?, '-01'))))
                    * 100, 2) AS Porcentaje_Ocupacion
       FROM Tipos_Habitacion AS t
       INNER JOIN Habitaciones AS h ON h.ID_Tipo_Habitacion = t.ID_Tipo_Habitacion
       LEFT JOIN Estancias AS e ON e.ID_Habitacion = h.ID_Habitacion
                            AND YEAR(e.Fecha_Entrada) = ?
                            AND MONTH(e.Fecha_Entrada) = ?
                            AND e.Fecha_Salida IS NOT NULL
       GROUP BY t.ID_Tipo_Habitacion, t.Nombre_Tipo`,
      [anio, mes, anio, mes],
    );

    res.json({ ok: true, datos: filas });
  } catch (error) {
    manejoErroresDB(res, error);
  }
};

// Ingresos mensuales: hospedaje vs servicios
// GET /dashboard/ingresos
const obtenerIngresosMensuales = async (req, res) => {
  try {
    const [filas] = await pool.query("SELECT * FROM v_ingresos_mensuales ORDER BY Mes ASC");

    res.json({ ok: true, datos: filas });
  } catch (error) {
    manejoErroresDB(res, error);
  }
};

module.exports = {
  obtenerOcupacionMensual,
  obtenerIngresosMensuales,
};
