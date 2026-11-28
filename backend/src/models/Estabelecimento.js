const mongoose = require("mongoose");

const estabelecimentoSchema = new mongoose.Schema(
    {
        data_atualizacao: {
            type: Date
        },

        categoria: {
            type: String,
            trim: true,
            maxlength: [150, "A categoria deve possuir no máximo 150 caracteres"]
        },

        nome_fantasia: {
            type: String,
            required: [true, "O nome fantasia é obrigatório"],
            trim: true,
            maxlength: [250, "O nome fantasia deve possuir no máximo 250 caracteres"]
        },

        atividade_principal: {
            type: String,
            trim: true,
            maxlength: [500, "A atividade principal deve possuir no máximo 500 caracteres"]
        },

        tipo_atividade: {
            type: String,
            trim: true,
            maxlength: [150, "O tipo de atividade deve possuir no máximo 150 caracteres"]
        },

        tipo_documento: {
            type: String,
            trim: true,
            enum: {
                values: ["", "CPF", "CNPJ"],
                message: "O tipo de documento deve ser CPF ou CNPJ"
            }
        },

        documento: {
            type: String,
            trim: true,
            maxlength: [18, "O documento deve possuir no máximo 18 caracteres"]
        },

        razao_social: {
            type: String,
            trim: true,
            maxlength: [250, "A razão social deve possuir no máximo 250 caracteres"]
        },

        cnae: {
            type: String,
            trim: true,
            maxlength: [20, "O CNAE deve possuir no máximo 20 caracteres"]
        }
    },
    {
        timestamps: true
    }
);

const Estabelecimento = mongoose.model(
    "Estabelecimento",
    estabelecimentoSchema
);

module.exports = Estabelecimento;