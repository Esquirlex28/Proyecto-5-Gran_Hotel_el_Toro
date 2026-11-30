const express = require('express');
const router = express.Router();
const {
  obtenerAcompanantes,
  obtenerAcompanantesPorEstancia,
  obtenerAcompananteById,
  registrarAcompanante,
  actualizarAcompanante,
  eliminarAcompanante
} = require('../controllers/acompanantes.controller');

router.get('/', obtenerAcompanantes);
router.get('/estancia/:idEstancia', obtenerAcompanantesPorEstancia);
router.get('/:id', obtenerAcompananteById);
router.post('/', registrarAcompanante);
router.put('/:id', actualizarAcompanante);
router.delete('/:id', eliminarAcompanante);

module.exports = router;