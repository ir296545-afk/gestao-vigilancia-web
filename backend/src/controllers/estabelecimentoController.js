const mongoose = require("mongoose");
const Estabelecimento = require("../models/Estabelecimento");
const Endereco = require("../models/Endereco");

// Campos permitidos no cadastro e na atualização
const camposPermitidos = [
    "data_atualizacao",
    "categoria",
    "nome_fantasia",
    "atividade_principal",
    "tipo_atividade",
    "tipo_documento",
    "documento",
    "razao_social",
    "cnae"
];

// Validar e preparar os dados recebidos
const validarDados = (body, cadastro = false) => {
    if (!body || typeof body !== "object" || Array.isArray(body)) {
        return {
            erro: "Dados do estabelecimento inválidos"
        };
    }

    const dados = {};

    for (const campo of Object.keys(body)) {
        // Impedir campos não autorizados e operadores NoSQL
        if (!camposPermitidos.includes(campo)) {
            return {
                erro: "O cadastro contém campos não permitidos"
            };
        }

        const valor = body[campo];

        // Validar campo de data
        if (campo === "data_atualizacao") {
            if (valor === "" || valor === null) {
                dados[campo] = null;
                continue;
            }

            if (
                typeof valor !== "string" ||
                Number.isNaN(Date.parse(valor))
            ) {
                return {
                    erro: "Data de atualização inválida"
                };
            }

            dados[campo] = new Date(valor);
            continue;
        }

        // Impedir objetos, arrays e outros tipos indevidos
        if (typeof valor !== "string") {
            return {
                erro: `O campo ${campo} deve ser um texto`
            };
        }

        dados[campo] = valor.trim();
    }

    // Validar nome fantasia no cadastro
    if (cadastro && !dados.nome_fantasia) {
        return {
            erro: "O nome fantasia é obrigatório"
        };
    }

    // Impedir atualização com nome fantasia vazio
    if (
        Object.hasOwn(dados, "nome_fantasia") &&
        !dados.nome_fantasia
    ) {
        return {
            erro: "O nome fantasia não pode ficar vazio"
        };
    }

    // Validar tipo de documento
    if (
        Object.hasOwn(dados, "tipo_documento") &&
        !["", "CPF", "CNPJ"].includes(dados.tipo_documento)
    ) {
        return {
            erro: "O tipo de documento deve ser CPF ou CNPJ"
        };
    }

    // Impedir atualização sem dados
    if (Object.keys(dados).length === 0) {
        return {
            erro: "Nenhum dado foi informado"
        };
    }

    return { dados };
};

// CREATE - Cadastrar um novo estabelecimento
const criarEstabelecimento = async (req, res) => {
    try {
        const resultado = validarDados(req.body, true);

        if (resultado.erro) {
            return res.status(400).json({
                mensagem: resultado.erro
            });
        }

        const estabelecimento = await Estabelecimento.create(
            resultado.dados
        );

        return res.status(201).json(estabelecimento);
    } catch (erro) {
        if (
            erro.name === "ValidationError" ||
            erro.name === "CastError"
        ) {
            return res.status(400).json({
                mensagem: "Dados do estabelecimento inválidos"
            });
        }

        console.error("Erro ao cadastrar estabelecimento:", erro.name);

        return res.status(500).json({
            mensagem: "Erro ao cadastrar estabelecimento"
        });
    }
};

// READ - Listar todos os estabelecimentos
const listarEstabelecimentos = async (req, res) => {
    try {
        const estabelecimentos = await Estabelecimento.find();

        return res.status(200).json(estabelecimentos);
    } catch (erro) {
        console.error("Erro ao listar estabelecimentos:", erro.name);

        return res.status(500).json({
            mensagem: "Erro ao listar estabelecimentos"
        });
    }
};

// READ - Buscar um estabelecimento pelo ID
const buscarEstabelecimentoPorId = async (req, res) => {
    try {
        if (!mongoose.isObjectIdOrHexString(req.params.id)) {
            return res.status(400).json({
                mensagem: "ID do estabelecimento inválido"
            });
        }

        const estabelecimento = await Estabelecimento.findById(
            req.params.id
        );

        if (!estabelecimento) {
            return res.status(404).json({
                mensagem: "Estabelecimento não encontrado"
            });
        }

        return res.status(200).json(estabelecimento);
    } catch (erro) {
        console.error("Erro ao buscar estabelecimento:", erro.name);

        return res.status(500).json({
            mensagem: "Erro ao buscar estabelecimento"
        });
    }
};

// UPDATE - Atualizar um estabelecimento
const atualizarEstabelecimento = async (req, res) => {
    try {
        if (!mongoose.isObjectIdOrHexString(req.params.id)) {
            return res.status(400).json({
                mensagem: "ID do estabelecimento inválido"
            });
        }

        const resultado = validarDados(req.body);

        if (resultado.erro) {
            return res.status(400).json({
                mensagem: resultado.erro
            });
        }

        const estabelecimento = await Estabelecimento.findByIdAndUpdate(
            req.params.id,
            {
                $set: resultado.dados
            },
            {
                returnDocument: "after",
                runValidators: true
            }
        );

        if (!estabelecimento) {
            return res.status(404).json({
                mensagem: "Estabelecimento não encontrado"
            });
        }

        return res.status(200).json(estabelecimento);
    } catch (erro) {
        if (
            erro.name === "ValidationError" ||
            erro.name === "CastError"
        ) {
            return res.status(400).json({
                mensagem: "Dados do estabelecimento inválidos"
            });
        }

        console.error("Erro ao atualizar estabelecimento:", erro.name);

        return res.status(500).json({
            mensagem: "Erro ao atualizar estabelecimento"
        });
    }
};

// DELETE - Excluir estabelecimento somente se não possuir endereços
const excluirEstabelecimento = async (req, res) => {
    try {
        if (!mongoose.isObjectIdOrHexString(req.params.id)) {
            return res.status(400).json({
                mensagem: "ID do estabelecimento inválido"
            });
        }

        const estabelecimento = await Estabelecimento.findById(
            req.params.id
        );

        if (!estabelecimento) {
            return res.status(404).json({
                mensagem: "Estabelecimento não encontrado"
            });
        }

        // Verificar se existem endereços vinculados
        const possuiEndereco = await Endereco.exists({
            estabelecimento: estabelecimento._id
        });

        if (possuiEndereco) {
            return res.status(409).json({
                mensagem:
                    "Este estabelecimento possui endereços cadastrados. Exclua os endereços antes de excluir o estabelecimento."
            });
        }

        await Estabelecimento.findByIdAndDelete(estabelecimento._id);

        return res.status(200).json({
            mensagem: "Estabelecimento excluído com sucesso"
        });
    } catch (erro) {
        console.error("Erro ao excluir estabelecimento:", erro.name);

        return res.status(500).json({
            mensagem: "Erro ao excluir estabelecimento"
        });
    }
};

module.exports = {
    criarEstabelecimento,
    listarEstabelecimentos,
    buscarEstabelecimentoPorId,
    atualizarEstabelecimento,
    excluirEstabelecimento
};