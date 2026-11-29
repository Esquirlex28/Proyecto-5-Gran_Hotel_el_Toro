const express = require('express');
const router = express.Router();
const { obtenerComodidadesPorTipo, agregarComodidad, quitarComodidad } =
    require('../controllers/tipohabitacioncomodidades.controller');

router.get('/:idTipo', obtenerComodidadesPorTipo);
router.post('/', agregarComodidad);
router.delete('/:id', quitarComodidad);

module.exports = router;