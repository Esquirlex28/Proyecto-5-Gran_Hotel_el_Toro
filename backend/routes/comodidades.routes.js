const express = require('express');
const router = express.Router();
const {
    obtenerComodidades,
    obtenerComodidadPorId,
    crearComodidad,
    editarComodidad,
    eliminarComodidad,
    cambiarEstadoComodidad
} = 
    require('../controllers/comodidades.controller');

router.get('/',obtenerComodidades);
router.get('/:id', obtenerComodidadPorId);
router.post('/', crearComodidad);
router.put('/:id', editarComodidad);
router.delete('/:id', eliminarComodidad);
router.patch('/:id/estado', cambiarEstadoComodidad);

module.exports=router;