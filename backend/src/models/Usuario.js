const mongoose = require("mongoose");

const usuarioSchema = new mongoose.Schema(
    {
        nome: {
            type: String,
            required: [true, "O nome é obrigatório"],
            trim: true,
            minlength: [2, "O nome deve possuir pelo menos 2 caracteres"],
            maxlength: [120, "O nome deve possuir no máximo 120 caracteres"]
        },

        email: {
            type: String,
            required: [true, "O email é obrigatório"],
            unique: true,
            lowercase: true,
            trim: true,
            maxlength: [254, "O email deve possuir no máximo 254 caracteres"],
            match: [
                /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                "Informe um email válido"
            ]
        },

        senha: {
            type: String,
            required: [true, "A senha é obrigatória"]
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Usuario", usuarioSchema);