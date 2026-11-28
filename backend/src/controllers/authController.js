const Usuario = require("../models/Usuario");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

// Validar formato do email
const emailValido = (email) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

// CADASTRAR USUÁRIO
const cadastrar = async (req, res) => {
  try {
    const { nome, email, senha } = req.body || {};

    // Validar os tipos dos dados recebidos
    if (
      typeof nome !== "string" ||
      typeof email !== "string" ||
      typeof senha !== "string"
    ) {
      return res.status(400).json({
        mensagem: "Nome, email e senha são obrigatórios e devem ser textos",
      });
    }

    const nomeNormalizado = nome.trim();
    const emailNormalizado = email.trim().toLowerCase();

    // Validar nome
    if (
      nomeNormalizado.length < 2 ||
      nomeNormalizado.length > 120
    ) {
      return res.status(400).json({
        mensagem: "O nome deve possuir entre 2 e 120 caracteres",
      });
    }

    // Validar email
    if (
      emailNormalizado.length > 254 ||
      !emailValido(emailNormalizado)
    ) {
      return res.status(400).json({
        mensagem: "Informe um email válido",
      });
    }

    // Validar senha
    if (
      senha.length < 8 ||
      Buffer.byteLength(senha, "utf8") > 72
    ) {
      return res.status(400).json({
        mensagem: "A senha deve possuir pelo menos 8 caracteres e no máximo 72 bytes",
      });
    }

    // Verificar se o email já está cadastrado
    const usuarioExistente = await Usuario.findOne({
      email: emailNormalizado,
    });

    if (usuarioExistente) {
      return res.status(400).json({
        mensagem: "Este email já está cadastrado",
      });
    }

    // Criptografar a senha
    const senhaCriptografada = await bcrypt.hash(senha, 10);

    // Criar usuário
    const usuario = await Usuario.create({
      nome: nomeNormalizado,
      email: emailNormalizado,
      senha: senhaCriptografada,
    });

    return res.status(201).json({
      mensagem: "Usuário cadastrado com sucesso",
      usuario: {
        id: usuario._id,
        nome: usuario.nome,
        email: usuario.email,
      },
    });
  } catch (error) {
    // Tratar duplicidade de email no banco de dados
    if (error.code === 11000) {
      return res.status(400).json({
        mensagem: "Este email já está cadastrado",
      });
    }

    console.error("Erro ao cadastrar usuário:", error.name);

    return res.status(500).json({
      mensagem: "Erro ao cadastrar usuário",
    });
  }
};

// REALIZAR LOGIN
const login = async (req, res) => {
  try {
    const { email, senha } = req.body || {};

    // Validar os tipos dos dados recebidos
    if (
      typeof email !== "string" ||
      typeof senha !== "string"
    ) {
      return res.status(400).json({
        mensagem: "Email e senha são obrigatórios e devem ser textos",
      });
    }

    const emailNormalizado = email.trim().toLowerCase();

    // Validar email e senha
    if (
      !emailValido(emailNormalizado) ||
      emailNormalizado.length > 254 ||
      !senha ||
      Buffer.byteLength(senha, "utf8") > 72
    ) {
      return res.status(400).json({
        mensagem: "Informe um email e uma senha válidos",
      });
    }

    // Buscar usuário
    const usuario = await Usuario.findOne({
      email: emailNormalizado,
    });

    if (!usuario) {
      return res.status(401).json({
        mensagem: "Email ou senha inválidos",
      });
    }

    // Verificar senha
    const senhaValida = await bcrypt.compare(
      senha,
      usuario.senha
    );

    if (!senhaValida) {
      return res.status(401).json({
        mensagem: "Email ou senha inválidos",
      });
    }

    // Gerar token JWT
    const token = jwt.sign(
      {
        id: usuario._id,
        email: usuario.email,
      },
      process.env.JWT_SECRET,
      {
        algorithm: "HS256",
        expiresIn: "1d",
      }
    );

    return res.status(200).json({
      mensagem: "Login realizado com sucesso",
      token,
      usuario: {
        id: usuario._id,
        nome: usuario.nome,
        email: usuario.email,
      },
    });
  } catch (error) {
    console.error("Erro ao realizar login:", error.name);

    return res.status(500).json({
      mensagem: "Erro ao realizar login",
    });
  }
};

module.exports = {
  cadastrar,
  login,
};