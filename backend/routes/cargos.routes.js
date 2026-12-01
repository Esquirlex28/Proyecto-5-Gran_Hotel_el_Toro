const express = require('express');
const router = express.Router();
const { 
    obtenerCargos, 
    crearCargo, 
    obtenerCargoById, 
    actualizarCargo, 
    eliminarCargo 
} = require('../controllers/cargos.controller');

router.get('/', obtenerCargos);
router.get('/:id', obtenerCargoById);
router.post('/', crearCargo);
router.put('/:id', actualizarCargo);
router.delete('/:id', eliminarCargo);

module.exports = router;