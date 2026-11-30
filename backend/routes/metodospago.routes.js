const express = require('express');
const router = express.Router();
const {
  obtenerMetodosPago,
  obtenerMetodoPagoById,
  registrarMetodoPago,
  actualizarMetodoPago,
  eliminarMetodoPago
} = require('../controllers/metodospago.controller');

router.get('/', obtenerMetodosPago);
router.get('/:id', obtenerMetodoPagoById);
router.post('/', registrarMetodoPago);
router.put('/:id', actualizarMetodoPago);
router.delete('/:id', eliminarMetodoPago);

module.exports = router;