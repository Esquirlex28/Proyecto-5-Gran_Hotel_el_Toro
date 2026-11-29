const express = require('express');
const router = express.Router();
const {listarReservaciones,listarReservacionesporid} = 
    require('../controllers/reservaciones.controller');
//ejemplos
//api/reservaciones?idHuesped=1
//api/reservaciones?estado=1
//api/reservaciones?idHabitacion=9	
router.get('/',listarReservaciones);
router.get('/:id',listarReservacionesporid);


module.exports = router;