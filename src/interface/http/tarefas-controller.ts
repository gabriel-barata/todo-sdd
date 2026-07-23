import type { Request, Response } from "express";
import type { CriarTarefa } from "../../application/criar-tarefa.js";
import type { ListarTarefas } from "../../application/listar-tarefas.js";

export function criarPostTarefaHandler(criarTarefa: CriarTarefa) {
  return async (req: Request, res: Response) => {
    const resultado = await criarTarefa.executar({
      titulo: req.body?.titulo,
      descricao: req.body?.descricao,
    });

    if (resultado.ok) {
      res.status(201).json(resultado.value);
      return;
    }

    res.status(400).json({ error: resultado.error });
  };
}

export function criarGetTarefasHandler(listarTarefas: ListarTarefas) {
  return async (_req: Request, res: Response) => {
    const tarefas = await listarTarefas.executar();
    res.status(200).json({ tasks: tarefas });
  };
}
