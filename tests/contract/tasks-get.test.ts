import { describe, expect, it } from "vitest";
import request from "supertest";
import { criarApp } from "../../src/interface/http/app.js";
import type { TarefaRepositorio } from "../../src/application/tarefa-repositorio.js";
import type { Tarefa } from "../../src/domain/tarefa.js";

function criarRepositorioFake(tarefasIniciais: Tarefa[] = []): TarefaRepositorio {
  const tarefas = [...tarefasIniciais];
  return {
    async listarTodas() {
      return tarefas;
    },
    async salvar(tarefa: Tarefa) {
      tarefas.push(tarefa);
    },
  };
}

describe("GET /api/tasks", () => {
  it("retorna 200 com tasks: [] quando não há tarefas", async () => {
    const app = criarApp(criarRepositorioFake());

    const resposta = await request(app).get("/api/tasks");

    expect(resposta.status).toBe(200);
    expect(resposta.body).toEqual({ tasks: [] });
  });

  it("retorna as tarefas cadastradas ordenadas da mais antiga para a mais recente", async () => {
    const antiga: Tarefa = {
      id: "1",
      titulo: "Comprar pão",
      descricao: "",
      criadoEm: "2026-07-23T10:00:00.000Z",
    };
    const recente: Tarefa = {
      id: "2",
      titulo: "Estudar TypeScript",
      descricao: "",
      criadoEm: "2026-07-23T12:00:00.000Z",
    };
    const app = criarApp(criarRepositorioFake([recente, antiga]));

    const resposta = await request(app).get("/api/tasks");

    expect(resposta.status).toBe(200);
    expect(resposta.body.tasks.map((t: Tarefa) => t.id)).toEqual(["1", "2"]);
  });
});
