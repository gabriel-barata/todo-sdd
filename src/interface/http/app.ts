import express, { type Express } from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { TarefaRepositorio } from "../../application/tarefa-repositorio.js";
import { CriarTarefa } from "../../application/criar-tarefa.js";
import { ListarTarefas } from "../../application/listar-tarefas.js";
import { criarPostTarefaHandler, criarGetTarefasHandler } from "./tarefas-controller.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function criarApp(repositorio: TarefaRepositorio): Express {
  const app = express();

  app.use(express.json());
  app.use(express.static(path.join(__dirname, "public")));

  const criarTarefa = new CriarTarefa(repositorio);
  const listarTarefas = new ListarTarefas(repositorio);

  const router = express.Router();
  router.post("/", criarPostTarefaHandler(criarTarefa));
  router.get("/", criarGetTarefasHandler(listarTarefas));
  app.use("/api/tasks", router);

  return app;
}
