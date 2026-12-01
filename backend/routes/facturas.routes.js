const express = require('express');
const router = express.Router();
const {
  obtenerEstadoCuenta,
  obtenerFacturas,
  obtenerFacturaById,
  emitirFactura,
  eliminarFactura
} = require('../controllers/facturas.controller');

router.get('/', obtenerFacturas);
router.get('/estado-cuenta/:idEstancia', obtenerEstadoCuenta);
router.get('/:id', obtenerFacturaById);
router.post('/', emitirFactura);
router.delete('/:id', eliminarFactura);

module.exports = router;