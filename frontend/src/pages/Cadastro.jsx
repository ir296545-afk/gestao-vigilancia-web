import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import api from "../services/api";

function Cadastro() {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [sucesso, setSucesso] = useState(false);

  const { autenticado, carregandoAuth } = useAuth();

  if (carregandoAuth) {
    return <p>Verificando autenticação...</p>;
  }

  if (autenticado) {
    return <Navigate to="/estabelecimentos" replace />;
  }

  const handleCadastro = async (evento) => {
    evento.preventDefault();
    setMensagem("");
    setSucesso(false);

    // Validar nome
    if (nome.trim().length < 2) {
      setMensagem("Informe um nome válido.");
      return;
    }

    // Validar tamanho mínimo da senha
    if (senha.length < 8) {
      setMensagem("A senha deve possuir pelo menos 8 caracteres.");
      return;
    }

    // Validar limite de bytes do bcrypt
    if (new TextEncoder().encode(senha).length > 72) {
      setMensagem("A senha deve possuir no máximo 72 bytes.");
      return;
    }

    // Verificar confirmação da senha
    if (senha !== confirmarSenha) {
      setMensagem("As senhas informadas não coincidem.");
      return;
    }

    setCarregando(true);

    try {
      const resposta = await api.post("/auth/cadastro", {
        nome: nome.trim(),
        email: email.trim().toLowerCase(),
        senha,
      });

      setSucesso(true);

      setMensagem(
        resposta.data.mensagem ||
          "Usuário cadastrado com sucesso."
      );

      // Limpar os campos após o cadastro
      setNome("");
      setEmail("");
      setSenha("");
      setConfirmarSenha("");
    } catch (error) {
      setMensagem(
        error.response?.data?.mensagem ||
          "Não foi possível realizar o cadastro."
      );
    } finally {
      setCarregando(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h1>Vigilância Sanitária</h1>
        <h2>Cadastro de usuário</h2>

        {!sucesso && (
          <form onSubmit={handleCadastro}>
            <div className="campo">
              <label htmlFor="nome">Nome completo</label>

              <input
                id="nome"
                type="text"
                placeholder="Digite seu nome completo"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                minLength={2}
                maxLength={120}
                autoComplete="name"
                required
              />
            </div>

            <div className="campo">
              <label htmlFor="email">Email</label>

              <input
                id="email"
                type="email"
                placeholder="Digite seu email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                maxLength={254}
                autoComplete="email"
                required
              />
            </div>

            <div className="campo">
              <label htmlFor="senha">Senha</label>

              <input
                id="senha"
                type="password"
                placeholder="Mínimo de 8 caracteres"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                minLength={8}
                maxLength={72}
                autoComplete="new-password"
                required
              />
            </div>

            <div className="campo">
              <label htmlFor="confirmarSenha">
                Confirmar senha
              </label>

              <input
                id="confirmarSenha"
                type="password"
                placeholder="Digite novamente sua senha"
                value={confirmarSenha}
                onChange={(e) =>
                  setConfirmarSenha(e.target.value)
                }
                minLength={8}
                maxLength={72}
                autoComplete="new-password"
                required
              />
            </div>

            <button type="submit" disabled={carregando}>
              {carregando ? "Cadastrando..." : "Cadastrar"}
            </button>
          </form>
        )}

        {mensagem && (
          <p
            className={sucesso ? "mensagem-sucesso" : "mensagem"}
            role={sucesso ? "status" : "alert"}
          >
            {mensagem}
          </p>
        )}

        <p className="link-autenticacao">
          {sucesso ? (
            <Link to="/login">Ir para o login</Link>
          ) : (
            <>
              Já possui uma conta?{" "}
              <Link to="/login">Entrar</Link>
            </>
          )}
        </p>
      </div>
    </div>
  );
}

export default Cadastro;