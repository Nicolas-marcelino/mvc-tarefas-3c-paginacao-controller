
const { tarefasModel } = require("../models/tarefasModel");
const { body, validationResult } = require("express-validator");

const moment = require("moment");
moment.locale("pt-br");

const tarefasController = {

    validarFormCad: [
        body("tarefa")
            .isLength({ min: 5, max: 45 })
            .withMessage("Nome da tarefa deve ter de 5 a 45 caracteres!"),

        body("situacao")
            .isInt({ min: 0, max: 4 })
            .withMessage("Situação deve ser um inteiro de 0 a 4"),

        body("prazo")
            .isISO8601()
            .withMessage("A data deve ser válida!"),

        body("prazo").custom((value) => {
            const hoje = moment();
            const prazo = moment(value);

            console.log(`${hoje} -- ${prazo}`);

            if (prazo.isSameOrAfter(hoje)) {
                return true;
            }

            throw new Error("A data deve ser hoje ou no futuro!");
        }),
    ],

    listarTarefas: async (req, res) => {
        res.locals.moment = moment;

        const paginaAtual = req.query.pagina || 1;
        const qtdePagina = 5;
        const offset = (paginaAtual - 1) * qtdePagina;

        try {
            const totalRegistros = await tarefasModel.totRegistros();
            const totalPaginas = Math.ceil(totalRegistros / qtdePagina);

            const paginador =
                totalPaginas > 1
                    ? {
                          paginaAtual,
                          totalPaginas,
                      }
                    : null;

            const linhas = await tarefasModel.findAll(
                offset,
                qtdePagina
            );

            res.render("pages/index", {
                linhasTabela: linhas,
                notificador: paginador,
            });
        } catch (erro) {
            console.log(erro);
        }
    },

    exibirCadastro: (req, res) => {
        res.locals.moment = moment;

        res.render("pages/cadastro", {
            listaErros: null,
            tituloAba: "Cadastro de tarefa",
            tituloPagina: "Nova Tarefa",
            tarefa: {
                id_tarefa: 0,
                nome_tarefa: "",
                prazo_tarefa: "",
                situacao_tarefa: 1,
            },
        });
    },

    alterarCadastro: async (req, res) => {
        res.locals.moment = moment;

        const { id } = req.query;

        try {
            const tarefa = await tarefasModel.findById(id);

            res.render("pages/cadastro", {
                listaErros: null,
                tituloAba: "Edição de tarefa",
                tituloPagina: "Alterar Tarefa",
                tarefa: tarefa[0],
            });
        } catch (erro) {
            console.log(erro);
        }
    },

    fazerCadastro: async (req, res) => {
        res.locals.moment = moment;

        const listaErros = validationResult(req);

        if (listaErros.isEmpty()) {
            const objJson = {
                id: req.body.id,
                nome: req.body.tarefa,
                prazo: req.body.prazo,
                situacao: req.body.situacao,
            };

            try {
                let result;

                if (objJson.id == 0) {
                    result = await tarefasModel.create(objJson);
                } else {
                    result = await tarefasModel.update(objJson);
                }

                console.log(result);
                return res.redirect("/");
            } catch (erro) {
                console.log(erro);
            }
        }

        console.log(listaErros);

        const tituloAba =
            req.query.id == 0
                ? "Cadastro de tarefa"
                : "Edição de tarefa";

        const tituloPagina =
            req.query.id == 0
                ? "Nova Tarefa"
                : "Alterar Tarefa";

        res.render("pages/cadastro", {
            listaErros,
            tituloAba,
            tituloPagina,
            tarefa: {
                id_tarefa: req.body.id,
                nome_tarefa: req.body.tarefa,
                prazo_tarefa: req.body.prazo,
                situacao_tarefa: req.body.situacao,
            },
        });
    },

    excluirTarefa: async (req, res) => {
        const { id } = req.query;

        if (!id) {
            return res.redirect("/?msg=ID inválido");
        }

        try {
            await tarefasModel.deleteLogico(id);

            console.log("Tarefa removida:", id);

            res.redirect(
                "/?msg=Tarefa removida com sucesso!"
            );
        } catch (erro) {
            console.error(
                "Erro na exclusão lógica:",
                erro
            );

            res.redirect(
                "/?msg=Não foi possível excluir a tarefa."
            );
        }
    },
};

module.exports = { tarefasController };

