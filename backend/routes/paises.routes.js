const express = require('express');
const router = express.Router();
const { 
    obtenerPaises, 
    crearPais, 
    obtenerPaisById, 
    actualizarPais, 
    eliminarPais 
} = require('../controllers/paises.controller');

router.get('/', obtenerPaises);
router.get('/:id', obtenerPaisById);
router.post('/', crearPais);
router.put('/:id', actualizarPais);
router.delete('/:id', eliminarPais);

module.exports = router;