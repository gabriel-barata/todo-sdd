import type { Tarefa } from "../domain/tarefa.js";

export interface TarefaRepositorio {
  listarTodas(): Promise<Tarefa[]>;
  salvar(tarefa: Tarefa): Promise<void>;
}
