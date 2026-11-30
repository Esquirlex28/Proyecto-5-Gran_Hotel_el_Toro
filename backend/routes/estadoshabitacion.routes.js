const express = require('express');
const router = express.Router();
const {obtenerEstadosHabitacion,obtenerEstadoHabitacionPorId,crearEstadoHabitacion,editarEstadoHabitacion,eliminarEstadoHabitacion} = 
    require('../controllers/estadoshabitacion.controller');

router.get('/',obtenerEstadosHabitacion);
router.get('/:id', obtenerEstadoHabitacionPorId);
router.post('/',crearEstadoHabitacion);
router.put('/:id', editarEstadoHabitacion);
router.delete('/:id', eliminarEstadoHabitacion);

module.exports=router;