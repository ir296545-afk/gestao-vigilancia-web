const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");

const autenticar = (req, res, next) => {
  try {
    const autorizacao = req.headers.authorization;

    // Verificar se o token foi informado
    if (!autorizacao || typeof autorizacao !== "string") {
      return res.status(401).json({
        mensagem: "Token não informado",
      });
    }

    const partes = autorizacao.split(" ");

    // Validar o formato Bearer Token
    if (
      partes.length !== 2 ||
      partes[0].toLowerCase() !== "bearer" ||
      !partes[1]
    ) {
      return res.status(401).json({
        mensagem: "Formato do token inválido",
      });
    }

    const token = partes[1];

    // Verificar a assinatura e a validade do token JWT
    const usuario = jwt.verify(
      token,
      process.env.JWT_SECRET,
      {
        algorithms: ["HS256"],
      }
    );

    // Validar os dados presentes no token
    if (
      !usuario ||
      typeof usuario !== "object" ||
      typeof usuario.id !== "string" ||
      !mongoose.isObjectIdOrHexString(usuario.id) ||
      typeof usuario.email !== "string" ||
      !usuario.email.trim() ||
      typeof usuario.exp !== "number"
    ) {
      return res.status(401).json({
        mensagem: "Token inválido",
      });
    }

    // Disponibilizar os dados do usuário autenticado
    req.usuario = usuario;

    next();
  } catch (error) {
    // Identificar token expirado
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        mensagem: "Token expirado. Realize o login novamente",
      });
    }

    return res.status(401).json({
      mensagem: "Token inválido",
    });
  }
};

module.exports = autenticar;