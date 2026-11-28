const mongoose = require("mongoose");
const Endereco = require("../models/Endereco");
const Estabelecimento = require("../models/Estabelecimento");

// Campos permitidos no cadastro e na atualização
const camposPermitidos = [
  "estabelecimento",
  "logradouro",
  "numero",
  "complemento",
  "bairro",
  "localidade",
  "cep",
];

// Validar e preparar os dados recebidos
const validarDados = (body, cadastro = false) => {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return {
      erro: "Dados do endereço inválidos",
    };
  }

  const dados = {};

  for (const campo of Object.keys(body)) {
    // Impedir campos não autorizados e operadores NoSQL
    if (!camposPermitidos.includes(campo)) {
      return {
        erro: "O endereço contém campos não permitidos",
      };
    }

    const valor = body[campo];

    // Validar o tipo dos dados recebidos
    if (typeof valor !== "string") {
      return {
        erro: `O campo ${campo} deve ser um texto`,
      };
    }

    dados[campo] = valor.trim();
  }

  // Validar estabelecimento obrigatório no cadastro
  if (cadastro && !dados.estabelecimento) {
    return {
      erro: "O estabelecimento é obrigatório",
    };
  }

  // Validar ID do estabelecimento
  if (
    Object.hasOwn(dados, "estabelecimento") &&
    !mongoose.isObjectIdOrHexString(dados.estabelecimento)
  ) {
    return {
      erro: "ID do estabelecimento inválido",
    };
  }

  // Validar logradouro obrigatório no cadastro
  if (cadastro && !dados.logradouro) {
    return {
      erro: "O logradouro é obrigatório",
    };
  }

  // Impedir atualização com logradouro vazio
  if (
    Object.hasOwn(dados, "logradouro") &&
    !dados.logradouro
  ) {
    return {
      erro: "O logradouro não pode ficar vazio",
    };
  }

  // Impedir atualização sem dados
  if (Object.keys(dados).length === 0) {
    return {
      erro: "Nenhum dado foi informado",
    };
  }

  return { dados };
};

// CREATE - Cadastrar endereço
const criarEndereco = async (req, res) => {
  try {
    const resultado = validarDados(req.body, true);

    if (resultado.erro) {
      return res.status(400).json({
        mensagem: resultado.erro,
      });
    }

    // Verificar se o estabelecimento existe
    const existe = await Estabelecimento.exists({
      _id: resultado.dados.estabelecimento,
    });

    if (!existe) {
      return res.status(404).json({
        mensagem: "Estabelecimento não encontrado",
      });
    }

    const endereco = await Endereco.create(
      resultado.dados
    );

    return res.status(201).json(endereco);
  } catch (erro) {
    if (
      erro.name === "ValidationError" ||
      erro.name === "CastError"
    ) {
      return res.status(400).json({
        mensagem: "Dados do endereço inválidos",
      });
    }

    console.error("Erro ao cadastrar endereço:", erro.name);

    return res.status(500).json({
      mensagem: "Erro ao cadastrar endereço",
    });
  }
};

// READ - Listar endereços
const listarEnderecos = async (req, res) => {
  try {
    const filtro = {};

    if (req.query.estabelecimento !== undefined) {
      const estabelecimento = req.query.estabelecimento;

      if (
        typeof estabelecimento !== "string" ||
        !mongoose.isObjectIdOrHexString(estabelecimento)
      ) {
        return res.status(400).json({
          mensagem: "ID do estabelecimento inválido",
        });
      }

      filtro.estabelecimento = estabelecimento;
    }

    const enderecos = await Endereco.find(filtro).populate(
      "estabelecimento",
      "nome_fantasia razao_social"
    );

    return res.status(200).json(enderecos);
  } catch (erro) {
    console.error("Erro ao listar endereços:", erro.name);

    return res.status(500).json({
      mensagem: "Erro ao listar endereços",
    });
  }
};

// READ - Buscar endereço pelo ID
const buscarEnderecoPorId = async (req, res) => {
  try {
    if (!mongoose.isObjectIdOrHexString(req.params.id)) {
      return res.status(400).json({
        mensagem: "ID do endereço inválido",
      });
    }

    const endereco = await Endereco.findById(
      req.params.id
    );

    if (!endereco) {
      return res.status(404).json({
        mensagem: "Endereço não encontrado",
      });
    }

    return res.status(200).json(endereco);
  } catch (erro) {
    console.error("Erro ao buscar endereço:", erro.name);

    return res.status(500).json({
      mensagem: "Erro ao buscar endereço",
    });
  }
};

// UPDATE - Atualizar endereço
const atualizarEndereco = async (req, res) => {
  try {
    if (!mongoose.isObjectIdOrHexString(req.params.id)) {
      return res.status(400).json({
        mensagem: "ID do endereço inválido",
      });
    }

    const resultado = validarDados(req.body);

    if (resultado.erro) {
      return res.status(400).json({
        mensagem: resultado.erro,
      });
    }

    // Verificar estabelecimento caso seja alterado
    if (Object.hasOwn(resultado.dados, "estabelecimento")) {
      const existe = await Estabelecimento.exists({
        _id: resultado.dados.estabelecimento,
      });

      if (!existe) {
        return res.status(404).json({
          mensagem: "Estabelecimento não encontrado",
        });
      }
    }

    const endereco = await Endereco.findByIdAndUpdate(
      req.params.id,
      {
        $set: resultado.dados,
      },
      {
        returnDocument: "after",
        runValidators: true,
      }
    );

    if (!endereco) {
      return res.status(404).json({
        mensagem: "Endereço não encontrado",
      });
    }

    return res.status(200).json(endereco);
  } catch (erro) {
    if (
      erro.name === "ValidationError" ||
      erro.name === "CastError"
    ) {
      return res.status(400).json({
        mensagem: "Dados do endereço inválidos",
      });
    }

    console.error("Erro ao atualizar endereço:", erro.name);

    return res.status(500).json({
      mensagem: "Erro ao atualizar endereço",
    });
  }
};

// DELETE - Excluir endereço
const excluirEndereco = async (req, res) => {
  try {
    if (!mongoose.isObjectIdOrHexString(req.params.id)) {
      return res.status(400).json({
        mensagem: "ID do endereço inválido",
      });
    }

    const endereco = await Endereco.findByIdAndDelete(
      req.params.id
    );

    if (!endereco) {
      return res.status(404).json({
        mensagem: "Endereço não encontrado",
      });
    }

    return res.status(200).json({
      mensagem: "Endereço excluído com sucesso",
    });
  } catch (erro) {
    console.error("Erro ao excluir endereço:", erro.name);

    return res.status(500).json({
      mensagem: "Erro ao excluir endereço",
    });
  }
};

module.exports = {
  criarEndereco,
  listarEnderecos,
  buscarEnderecoPorId,
  atualizarEndereco,
  excluirEndereco,
};