require("dotenv").config();

const express = require("express");
const cors = require("cors");
const conectarBanco = require("./config/database");

const estabelecimentoRoutes = require("./routes/estabelecimentoRoutes");
const enderecoRoutes = require("./routes/enderecoRoutes");
const authRoutes = require("./routes/authRoutes");

const app = express();

// Desabilitar identificação do Express nos cabeçalhos
app.disable("x-powered-by");

// Definir origens autorizadas
const origensPermitidas = (
  process.env.CORS_ORIGIN ||
  "http://localhost:5173,http://127.0.0.1:5173"
)
  .split(",")
  .map((origem) => origem.trim())
  .filter(Boolean);

// Configuração de segurança do CORS
app.use(
  cors({
    origin: (origem, callback) => {
      // Permitir requisições sem origem, como testes via terminal
      if (!origem || origensPermitidas.includes(origem)) {
        return callback(null, true);
      }

      const erro = new Error("Origem não autorizada pelo CORS");
      erro.status = 403;

      return callback(erro);
    },

    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],

    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// Limitar o tamanho dos dados recebidos
app.use(express.json({ limit: "100kb" }));

// Cabeçalhos básicos de segurança
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  next();
});

// Rotas de estabelecimentos
app.use("/api/estabelecimentos", estabelecimentoRoutes);

// Rotas de endereços
app.use("/api/enderecos", enderecoRoutes);

// Rotas de autenticação
app.use("/auth", authRoutes);

// Rota inicial
app.get("/", (req, res) => {
  res.send("API da Vigilância Sanitária funcionando");
});

// Tratamento de rotas inexistentes
app.use((req, res) => {
  return res.status(404).json({
    mensagem: "Rota não encontrada",
  });
});

// Tratamento centralizado de erros
app.use((erro, req, res, next) => {
  if (res.headersSent) {
    return next(erro);
  }

  if (erro.status === 403) {
    return res.status(403).json({
      mensagem: "Origem não autorizada pelo CORS",
    });
  }

  if (erro.type === "entity.too.large") {
    return res.status(413).json({
      mensagem: "O tamanho dos dados enviados excede o limite permitido",
    });
  }

  if (erro.type === "entity.parse.failed") {
    return res.status(400).json({
      mensagem: "Formato JSON inválido",
    });
  }

  console.error("Erro interno do servidor:", erro.name);

  return res.status(500).json({
    mensagem: "Erro interno do servidor",
  });
});

// Configuração da porta
const PORT = process.env.PORT || 3000;

// Verificar configuração obrigatória do JWT
if (!process.env.JWT_SECRET || !process.env.JWT_SECRET.trim()) {
  console.error("A variável JWT_SECRET não foi configurada");
  process.exit(1);
}

// Conectar ao banco e iniciar o servidor
conectarBanco().then(() => {
  app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
  });
});