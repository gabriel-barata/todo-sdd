import { describe, expect, it } from "vitest";
import { CriarTarefa } from "../../src/application/criar-tarefa.js";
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

describe("CriarTarefa (caminho feliz)", () => {
  it("cria uma tarefa com título e descrição", async () => {
    const repo = criarRepositorioFake();
    const criarTarefa = new CriarTarefa(repo);

    const resultado = await criarTarefa.executar({
      titulo: "Comprar pão",
      descricao: "Padaria da esquina",
    });

    expect(resultado.ok).toBe(true);
    if (resultado.ok) {
      expect(resultado.value.titulo).toBe("Comprar pão");
      expect(resultado.value.descricao).toBe("Padaria da esquina");
      expect(typeof resultado.value.id).toBe("string");
      expect(resultado.value.id.length).toBeGreaterThan(0);
      expect(() => new Date(resultado.value.criadoEm)).not.toThrow();
      expect(new Date(resultado.value.criadoEm).toISOString()).toBe(resultado.value.criadoEm);
    }

    const tarefas = await repo.listarTodas();
    expect(tarefas).toHaveLength(1);
  });

  it("cria uma tarefa apenas com título, com descrição vazia", async () => {
    const repo = criarRepositorioFake();
    const criarTarefa = new CriarTarefa(repo);

    const resultado = await criarTarefa.executar({ titulo: "Estudar TypeScript" });

    expect(resultado.ok).toBe(true);
    if (resultado.ok) {
      expect(resultado.value.descricao).toBe("");
    }
  });
});

describe("CriarTarefa (validação e duplicidade)", () => {
  it("recusa título vazio ou só com espaços", async () => {
    const criarTarefa = new CriarTarefa(criarRepositorioFake());

    const resultado = await criarTarefa.executar({ titulo: "   " });

    expect(resultado).toEqual({ ok: false, error: "TITULO_OBRIGATORIO" });
  });

  it("recusa título com mais de 100 caracteres", async () => {
    const criarTarefa = new CriarTarefa(criarRepositorioFake());

    const resultado = await criarTarefa.executar({ titulo: "a".repeat(101) });

    expect(resultado).toEqual({ ok: false, error: "TITULO_MUITO_LONGO" });
  });

  it("recusa descrição com mais de 500 caracteres", async () => {
    const criarTarefa = new CriarTarefa(criarRepositorioFake());

    const resultado = await criarTarefa.executar({
      titulo: "Comprar pão",
      descricao: "a".repeat(501),
    });

    expect(resultado).toEqual({ ok: false, error: "DESCRICAO_MUITO_LONGA" });
  });

  it("recusa título duplicado ignorando maiúsculas/minúsculas e espaços nas extremidades", async () => {
    const existente: Tarefa = {
      id: "1",
      titulo: "Comprar pão",
      descricao: "",
      criadoEm: "2026-07-23T10:00:00.000Z",
    };
    const criarTarefa = new CriarTarefa(criarRepositorioFake([existente]));

    const resultado = await criarTarefa.executar({ titulo: "  comprar PÃO  " });

    expect(resultado).toEqual({ ok: false, error: "TITULO_DUPLICADO" });
  });

  it("permite criar após corrigir o título rejeitado", async () => {
    const repo = criarRepositorioFake();
    const criarTarefa = new CriarTarefa(repo);

    const recusado = await criarTarefa.executar({ titulo: "" });
    expect(recusado.ok).toBe(false);

    const aceito = await criarTarefa.executar({ titulo: "Comprar pão" });
    expect(aceito.ok).toBe(true);
  });
});
