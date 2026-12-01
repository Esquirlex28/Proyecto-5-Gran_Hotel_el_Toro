const express = require('express');
const router = express.Router();
const { 
    obtenerEmpleados, 
    crearEmpleado,
    obtenerEmpleadoById, 
    actualizarEmpleado, 
    eliminarEmpleado,
    cambiarEstadoEmpleado
} = require('../controllers/empleados.controller');

router.get('/', obtenerEmpleados);
router.post('/', crearEmpleado);
router.get('/:id', obtenerEmpleadoById);
router.put('/:id', actualizarEmpleado);
router.delete('/:id', eliminarEmpleado);
router.patch('/:id/estado', cambiarEstadoEmpleado);

module.exports = router;