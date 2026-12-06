const express = require('express');
const router = express.Router();
const {
  obtenerTemporadasAlta,
  obtenerTemporadaAltaById,
  crearTemporadaAlta,
  actualizarTemporadaAlta,
  cambiarEstadoTemporadaAlta,
  eliminarTemporadaAlta
} = require('../controllers/temporadasalta.controller');

router.get('/', obtenerTemporadasAlta);
router.get('/:id', obtenerTemporadaAltaById);
router.post('/', crearTemporadaAlta);
router.put('/:id', actualizarTemporadaAlta);
router.patch('/:id/estado', cambiarEstadoTemporadaAlta);
router.delete('/:id', eliminarTemporadaAlta);

module.exports = router;