const express = require('express');
const router = express.Router();
const {
  obtenerTarjetas,
  obtenerTarjetaById,
  registrarTarjeta,
  actualizarTarjeta,
  eliminarTarjeta
} = require('../controllers/tarjetas.controller');

router.get('/', obtenerTarjetas);
router.get('/:id', obtenerTarjetaById);
router.post('/', registrarTarjeta);
router.put('/:id', actualizarTarjeta);
router.delete('/:id', eliminarTarjeta);

module.exports = router;