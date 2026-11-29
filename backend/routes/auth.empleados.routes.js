const express = require('express');
const router = express.Router();
const {
  registroEmpleado,
  loginEmpleado,
  obtenerUsuariosEmpleados,
  obtenerUsuarioEmpleadoById,
  actualizarUsuarioEmpleado,
  eliminarUsuarioEmpleado
} = require('../controllers/auth.empleados.controller');

router.post('/registro', registroEmpleado);
router.post('/login', loginEmpleado);

router.get('/', obtenerUsuariosEmpleados);
router.get('/:id', obtenerUsuarioEmpleadoById);
router.put('/:id', actualizarUsuarioEmpleado);
router.delete('/:id', eliminarUsuarioEmpleado);

module.exports = router;