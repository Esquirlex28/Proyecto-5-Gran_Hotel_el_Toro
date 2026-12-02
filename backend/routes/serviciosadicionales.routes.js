const express = require("express");
const router = express.Router();
const {
  obtenerServiciosAdicionales,
  obtenerServiciosPrereservables,
  obtenerServicioAdicionalPorId,
  crearServiciosAdicionales,
  editarServicioAdicional,
  eliminarServicioAdicional,
} = require("../controllers/serviciosadicionales.controller");

router.get("/", obtenerServiciosAdicionales);
router.get("/prereservables", obtenerServiciosPrereservables);
router.get("/:id", obtenerServicioAdicionalPorId);
router.post("/", crearServiciosAdicionales);
router.put("/:id", editarServicioAdicional);
router.delete("/:id", eliminarServicioAdicional);

module.exports = router;