const express = require("express");
const router = express.Router();
const {
  obtenerOcupacionMensual,
  obtenerIngresosMensuales,
} = require("../controllers/dashboard.controller");

router.get("/ocupacion", obtenerOcupacionMensual);
router.get("/ingresos", obtenerIngresosMensuales);

module.exports = router;
