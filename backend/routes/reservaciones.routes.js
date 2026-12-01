const express = require('express');
const router = express.Router();
const {listarReservaciones,listarReservacionesporid,crearReservacion,
    habitacionesLibresEntreFechasYCapacidad,cancelarReservacion,eliminarReservacion} = 
    require('../controllers/reservaciones.controller');
//ejemplos
//api/reservaciones?idHuesped=1
//api/reservaciones?estado=1
//api/reservaciones?idHabitacion=9	
router.get('/',listarReservaciones);
router.get('/disponibles',habitacionesLibresEntreFechasYCapacidad);
router.delete('/:id',eliminarReservacion);
router.get('/:id',listarReservacionesporid);
router.post('/', crearReservacion);
router.patch('/:id/cancelar', cancelarReservacion);


module.exports = router;