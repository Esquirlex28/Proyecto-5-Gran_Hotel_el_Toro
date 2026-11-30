const express = require('express');
const router = express.Router();
const { 
    obtenerClientes, 
    registrarCliente, 
    obtenerClienteById, 
    actualizarCliente, 
    eliminarCliente 
} = require('../controllers/clientes.controller');

router.get('/', obtenerClientes);
router.get('/:id', obtenerClienteById);
router.post('/', registrarCliente);
router.put('/:id', actualizarCliente);
router.delete('/:id', eliminarCliente);

module.exports = router;