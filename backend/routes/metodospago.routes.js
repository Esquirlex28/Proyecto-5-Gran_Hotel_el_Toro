const express = require('express');
const router = express.Router();
const {
  obtenerMetodosPago,
  obtenerMetodoPagoById,
  registrarMetodoPago,
  actualizarMetodoPago,
  eliminarMetodoPago,
  cambiarEstadoMetodoPago
} = require('../controllers/metodospago.controller');

router.get('/', obtenerMetodosPago);
router.get('/:id', obtenerMetodoPagoById);
router.post('/', registrarMetodoPago);
router.put('/:id', actualizarMetodoPago);
router.delete('/:id', eliminarMetodoPago);
router.patch('/:id/estado', cambiarEstadoMetodoPago);

module.exports = router;