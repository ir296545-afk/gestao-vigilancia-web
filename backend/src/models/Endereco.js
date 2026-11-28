const mongoose = require("mongoose");

const enderecoSchema = new mongoose.Schema(
    {
        estabelecimento: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Estabelecimento",
            required: [true, "O estabelecimento é obrigatório"]
        },

        logradouro: {
            type: String,
            required: [true, "O logradouro é obrigatório"],
            trim: true,
            maxlength: [250, "O logradouro deve possuir no máximo 250 caracteres"]
        },

        numero: {
            type: String,
            trim: true,
            maxlength: [20, "O número deve possuir no máximo 20 caracteres"]
        },

        complemento: {
            type: String,
            trim: true,
            maxlength: [250, "O complemento deve possuir no máximo 250 caracteres"]
        },

        bairro: {
            type: String,
            trim: true,
            maxlength: [150, "O bairro deve possuir no máximo 150 caracteres"]
        },

        localidade: {
            type: String,
            trim: true,
            maxlength: [150, "A localidade deve possuir no máximo 150 caracteres"]
        },

        cep: {
            type: String,
            trim: true,
            maxlength: [9, "O CEP deve possuir no máximo 9 caracteres"],
            match: [
                /^(?:\d{5}-?\d{3})?$/,
                "Informe um CEP válido"
            ]
        }
    },
    {
        timestamps: true
    }
);

const Endereco = mongoose.model(
    "Endereco",
    enderecoSchema
);

module.exports = Endereco;