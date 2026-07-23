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

describe("POST /api/tasks (validação)", () => {
  it("retorna 400 TITULO_OBRIGATORIO para título em branco", async () => {
    const app = criarApp(criarRepositorioFake());

    const resposta = await request(app).post("/api/tasks").send({ titulo: "   " });

    expect(resposta.status).toBe(400);
    expect(resposta.body).toEqual({ error: "TITULO_OBRIGATORIO" });
  });

  it("retorna 400 TITULO_DUPLICADO para título já existente (normalizado)", async () => {
    const existente: Tarefa = {
      id: "1",
      titulo: "Comprar pão",
      descricao: "",
      criadoEm: "2026-07-23T10:00:00.000Z",
    };
    const app = criarApp(criarRepositorioFake([existente]));

    const resposta = await request(app)
      .post("/api/tasks")
      .send({ titulo: "  comprar PÃO  " });

    expect(resposta.status).toBe(400);
    expect(resposta.body).toEqual({ error: "TITULO_DUPLICADO" });
  });

  it("retorna 400 TITULO_MUITO_LONGO para título acima de 100 caracteres", async () => {
    const app = criarApp(criarRepositorioFake());

    const resposta = await request(app)
      .post("/api/tasks")
      .send({ titulo: "a".repeat(101) });

    expect(resposta.status).toBe(400);
    expect(resposta.body).toEqual({ error: "TITULO_MUITO_LONGO" });
  });

  it("retorna 400 DESCRICAO_MUITO_LONGA para descrição acima de 500 caracteres", async () => {
    const app = criarApp(criarRepositorioFake());

    const resposta = await request(app)
      .post("/api/tasks")
      .send({ titulo: "Comprar pão", descricao: "a".repeat(501) });

    expect(resposta.status).toBe(400);
    expect(resposta.body).toEqual({ error: "DESCRICAO_MUITO_LONGA" });
  });
});
