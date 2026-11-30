const express = require('express');
const router = express.Router();
const {obtenerTiposHabitacion,obtenerTipoHabitacionPorId,crearTipoHabitacion,editarTipoHabitacion,eliminarTipoHabitacion} = 
    require('../controllers/tipohabitaciones.controller');

router.get('/', obtenerTiposHabitacion);
router.get('/:id', obtenerTipoHabitacionPorId);
router.post('/', crearTipoHabitacion);
router.put('/:id', editarTipoHabitacion);
router.delete('/:id', eliminarTipoHabitacion);

module.exports=router;