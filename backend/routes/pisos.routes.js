const express = require('express');
const router = express.Router();
const { obtenerPisos, obtenerPisoPorId, crearPiso, editarPiso, eliminarPiso } =
    require('../controllers/pisos.controller');

router.get('/', obtenerPisos);
router.get('/:id', obtenerPisoPorId);
router.post('/', crearPiso);
router.put('/:id', editarPiso);
router.delete('/:id', eliminarPiso);

module.exports = router;