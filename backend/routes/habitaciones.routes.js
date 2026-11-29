const express = require('express');
const router = express.Router();
const {obtenerHabitaciones, crearHabitacion,editarHabitacion,eliminarHabitacion,
    obtenerHabitacionporID,obtenerHabitacionesconestado,cambiarEstadoHabitacion} = 
    require('../controllers/habitaciones.controller');

router.get('/',obtenerHabitaciones);
router.get('/estado',obtenerHabitacionesconestado);
router.get('/:id',obtenerHabitacionporID);
router.post('/',crearHabitacion);
router.put('/:id',editarHabitacion);
router.delete('/:id',eliminarHabitacion);
router.patch('/:id/estado', cambiarEstadoHabitacion);

module.exports = router;