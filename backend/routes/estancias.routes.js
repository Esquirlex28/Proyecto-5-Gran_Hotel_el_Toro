const express = require("express");
const router = express.Router();
const{listarEstancias,listarEstanciaPorId,checkInEstancia,checkOutEstancia,estanciasSinCheckout} = require("../controllers/estancia.controller");

router.get("/", listarEstancias);
router.get("/estado", estanciasSinCheckout);
router.get("/:id", listarEstanciaPorId);
router.post("/checkin", checkInEstancia);
router.patch("/:id/checkout", checkOutEstancia);

module.exports = router;