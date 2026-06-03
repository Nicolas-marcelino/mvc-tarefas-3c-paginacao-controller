const express = require("express");
const router = express.Router();

const moment = require("moment");
moment.locale("pt-br");

const { body, validationResult } = require("express-validator");

const { tarefasController } = require("../controllers/tarefasController");
const { tarefasModel } = require("../models/tarefasModel");

// Página inicial
router.get("/", (req, res) => {
    tarefasController.listarTarefas(req, res);
});

// Exibir formulário de cadastro
router.get("/cadastro", (req, res) => {
    tarefasController.exibirCadastro(req, res);
});

// Exibir formulário de alteração
router.get("/alterar", (req, res) => {
    tarefasController.alterarCadastro(req, res);
});

// Excluir tarefa
router.get("/excluir", (req, res) => {
    tarefasController.excluirTarefa(req, res);
});

// Cadastro e atualização de tarefas
router.post(
    "/cadastro",
    tarefasController.validarFormCad,
    (req, res) => {
        tarefasController.fazerCadastro(req, res);
    }
);

// Teste de insert
router.get("/teste-insert", async (req, res) => {
    const dadosInsert = {
        nome: "instalar o fortnite no Lab 1 Terreo",
        prazo: "2026-03-19"
    };

    try {
        const resultInsert = await tarefasModel.create(dadosInsert);
        res.send(resultInsert);
    } catch (erro) {
        console.log(erro);
    }
});

// Delete físico (hard delete)
router.get("/teste-delete", async (req, res) => {
    const idTarefa = 17;

    try {
        const resultDelete = await tarefasModel.deleteFisico(idTarefa);
        res.send(resultDelete);
    } catch (erro) {
        console.log(erro);
    }
});

// Delete lógico (soft delete)
router.get("/teste-soft-delete", async (req, res) => {
    const idTarefa = 15;

    try {
        const resultUpdate = await tarefasModel.deleteLogico(idTarefa);
        res.send(resultUpdate);
    } catch (erro) {
        console.log(erro);
    }
});

module.exports = router;