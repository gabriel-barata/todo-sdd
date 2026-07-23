import { describe, expect, it } from "vitest";
import request from "supertest";
import { criarApp } from "../../src/interface/http/app.js";
import type { TarefaRepositorio } from "../../src/application/tarefa-repositorio.js";
import type { Tarefa } from "../../src/domain/tarefa.js";

function criarRepositorioFake(): TarefaRepositorio {
  const tarefas: Tarefa[] = [];
  return {
    async listarTodas() {
      return tarefas;
    },
    async salvar(tarefa: Tarefa) {
      tarefas.push(tarefa);
    },
  };
}

describe("POST /api/tasks (caminho feliz)", () => {
  it("cria tarefa com título e descrição e retorna 201", async () => {
    const app = criarApp(criarRepositorioFake());

    const resposta = await request(app)
      .post("/api/tasks")
      .send({ titulo: "Comprar pão", descricao: "Padaria da esquina" });

    expect(resposta.status).toBe(201);
    expect(resposta.body).toMatchObject({
      titulo: "Comprar pão",
      descricao: "Padaria da esquina",
    });
    expect(typeof resposta.body.id).toBe("string");
    expect(typeof resposta.body.criadoEm).toBe("string");
  });

  it("cria tarefa apenas com título e retorna descricao vazia", async () => {
    const app = criarApp(criarRepositorioFake());

    const resposta = await request(app)
      .post("/api/tasks")
      .send({ titulo: "Estudar TypeScript" });

    expect(resposta.status).toBe(201);
    expect(resposta.body.descricao).toBe("");
  });
});
