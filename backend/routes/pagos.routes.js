const express = require('express');
const router = express.Router();
const {
  obtenerPagos,
  obtenerPagosPorFactura,
  registrarPago,
  eliminarPago
} = require('../controllers/pagos.controller');

router.get('/', obtenerPagos);
router.get('/factura/:idFactura', obtenerPagosPorFactura);
router.post('/', registrarPago);
router.delete('/:id', eliminarPago);

module.exports = router;