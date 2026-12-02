const express = require("express");
const router = express.Router();
const {
  obtenerConsumos,
  obtenerConsumosPorEstancia,
  obtenerConsumosPorHabitacion,
  obtenerConsumosPorReservacion,
  obtenerConsumoPorId,
  crearConsumo,
  editarConsumo,
  eliminarConsumo,
} = require("../controllers/consumos.controller");

router.get("/", obtenerConsumos);
router.get("/estancia/:idEstancia", obtenerConsumosPorEstancia);
router.get("/habitacion/:idHabitacion", obtenerConsumosPorHabitacion);
router.get("/reservacion/:idReservacion", obtenerConsumosPorReservacion);
router.get("/:id", obtenerConsumoPorId);
router.post("/", crearConsumo);
router.put("/:id", editarConsumo);
router.delete("/:id", eliminarConsumo);

module.exports = router;