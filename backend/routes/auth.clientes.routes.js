const express = require('express');
const router = express.Router();
const {
  registroCliente,
  loginCliente,
  obtenerUsuariosClientes,
  obtenerUsuarioClienteById,
  actualizarUsuarioCliente,
  eliminarUsuarioCliente
} = require('../controllers/auth.clientes.controller');

router.post('/registro', registroCliente);
router.post('/login', loginCliente);

router.get('/', obtenerUsuariosClientes);
router.get('/:id', obtenerUsuarioClienteById);
router.put('/:id', actualizarUsuarioCliente);
router.delete('/:id', eliminarUsuarioCliente);

module.exports = router;