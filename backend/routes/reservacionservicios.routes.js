const express = require("express");
const router = express.Router();
const {
  obtenerReservacionServicios,
  obtenerServiciosPorReservacion,
  crearServicioReservacion,
  editarServicioReservacion,
  eliminarServicioReservacion,
} = require("../controllers/reservacionservicios.controller");

router.get("/", obtenerReservacionServicios);
router.get("/reservacion/:idReservacion", obtenerServiciosPorReservacion);
router.post("/", crearServicioReservacion);
router.put("/:id", editarServicioReservacion);
router.delete("/:id", eliminarServicioReservacion);

module.exports = router;