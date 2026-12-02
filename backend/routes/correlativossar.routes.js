const express = require('express');
const router = express.Router();
const {
  obtenerCorrelativosSAR,
  obtenerCorrelativoSARById,
  registrarCorrelativoSAR,
  actualizarCorrelativoSAR,
  cambiarEstadoCorrelativoSAR,
  eliminarCorrelativoSAR
} = require('../controllers/correlativossar.controller');

router.get('/', obtenerCorrelativosSAR);
router.get('/:id', obtenerCorrelativoSARById);
router.post('/', registrarCorrelativoSAR);
router.put('/:id', actualizarCorrelativoSAR);
router.patch('/:id/estado', cambiarEstadoCorrelativoSAR);
router.delete('/:id', eliminarCorrelativoSAR);

module.exports = router;