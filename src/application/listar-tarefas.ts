import type { Tarefa } from "../domain/tarefa.js";
import type { TarefaRepositorio } from "./tarefa-repositorio.js";

export class ListarTarefas {
  constructor(private readonly repositorio: TarefaRepositorio) {}

  async executar(): Promise<Tarefa[]> {
    const tarefas = await this.repositorio.listarTodas();
    return [...tarefas].sort((a, b) => a.criadoEm.localeCompare(b.criadoEm));
  }
}
