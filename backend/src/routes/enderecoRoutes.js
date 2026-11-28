const express = require("express");
const autenticar = require("../middlewares/authMiddleware");

const {
  criarEndereco,
  listarEnderecos,
  buscarEnderecoPorId,
  atualizarEndereco,
  excluirEndereco,
} = require("../controllers/enderecoController");

const router = express.Router();

// CREATE - Cadastrar endereço
router.post("/", autenticar, criarEndereco);

// READ - Listar endereços
router.get("/", autenticar, listarEnderecos);

// READ - Buscar endereço pelo ID
router.get("/:id", autenticar, buscarEnderecoPorId);

// UPDATE - Atualizar endereço
router.put("/:id", autenticar, atualizarEndereco);

// DELETE - Excluir endereço
router.delete("/:id", autenticar, excluirEndereco);

module.exports = router;