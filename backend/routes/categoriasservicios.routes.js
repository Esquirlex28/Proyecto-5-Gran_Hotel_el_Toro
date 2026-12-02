const express = require("express");
const router = express.Router();
const {
  obtenerCategoriasServicios,
  obtenerCategoriaServicioPorId,
  crearCategoriaServicio,
  editarCategoriaServicio,
  eliminarCategoriaServicio,
} = require("../controllers/categoriasservicios.controller");

router.get("/", obtenerCategoriasServicios);
router.get("/:id", obtenerCategoriaServicioPorId);
router.post("/", crearCategoriaServicio);
router.put("/:id", editarCategoriaServicio);
router.delete("/:id", eliminarCategoriaServicio);

module.exports = router;