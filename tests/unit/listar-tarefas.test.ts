import { describe, expect, it } from "vitest";
import { ListarTarefas } from "../../src/application/listar-tarefas.js";
import type { TarefaRepositorio } from "../../src/application/tarefa-repositorio.js";
import type { Tarefa } from "../../src/domain/tarefa.js";

function criarRepositorioFake(tarefas: Tarefa[]): TarefaRepositorio {
  return {
    async listarTodas() {
      return tarefas;
    },
    async salvar() {
      throw new Error("não usado neste teste");
    },
  };
}

describe("ListarTarefas", () => {
  it("retorna lista vazia quando não há tarefas", async () => {
    const listarTarefas = new ListarTarefas(criarRepositorioFake([]));

    const tarefas = await listarTarefas.executar();

    expect(tarefas).toEqual([]);
  });

  it("retorna as tarefas ordenadas por criadoEm ascendente", async () => {
    const maisRecente: Tarefa = {
      id: "2",
      titulo: "Estudar TypeScript",
      descricao: "",
      criadoEm: "2026-07-23T12:00:00.000Z",
    };
    const maisAntiga: Tarefa = {
      id: "1",
      titulo: "Comprar pão",
      descricao: "",
      criadoEm: "2026-07-23T10:00:00.000Z",
    };
    // Propositalmente fora de ordem para validar a ordenação do use case.
    const listarTarefas = new ListarTarefas(criarRepositorioFake([maisRecente, maisAntiga]));

    const tarefas = await listarTarefas.executar();

    expect(tarefas.map((t) => t.id)).toEqual(["1", "2"]);
  });
});
