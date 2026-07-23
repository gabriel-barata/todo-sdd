import { describe, expect, it, beforeEach, afterEach } from "vitest";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { TarefaArquivoRepositorio } from "../../src/infrastructure/tarefa-arquivo-repositorio.js";
import type { Tarefa } from "../../src/domain/tarefa.js";

describe("TarefaArquivoRepositorio", () => {
  let dir: string;
  let arquivo: string;

  beforeEach(async () => {
    dir = await mkdtemp(path.join(tmpdir(), "tarefas-"));
    arquivo = path.join(dir, "tasks.json");
  });

  afterEach(async () => {
    await rm(dir, { recursive: true, force: true });
  });

  it("retorna lista vazia quando o arquivo ainda não existe", async () => {
    const repo = new TarefaArquivoRepositorio(arquivo);

    const tarefas = await repo.listarTodas();

    expect(tarefas).toEqual([]);
  });

  it("persiste uma tarefa e a lê de volta em uma nova instância do repositório", async () => {
    const repo = new TarefaArquivoRepositorio(arquivo);
    const tarefa: Tarefa = {
      id: "1",
      titulo: "Comprar pão",
      descricao: "Padaria da esquina",
      criadoEm: "2026-07-23T10:00:00.000Z",
    };

    await repo.salvar(tarefa);

    const outroRepo = new TarefaArquivoRepositorio(arquivo);
    const tarefas = await outroRepo.listarTodas();

    expect(tarefas).toEqual([tarefa]);
  });

  it("acumula múltiplas tarefas salvas em chamadas sucessivas", async () => {
    const repo = new TarefaArquivoRepositorio(arquivo);
    const tarefa1: Tarefa = {
      id: "1",
      titulo: "Comprar pão",
      descricao: "",
      criadoEm: "2026-07-23T10:00:00.000Z",
    };
    const tarefa2: Tarefa = {
      id: "2",
      titulo: "Estudar TypeScript",
      descricao: "",
      criadoEm: "2026-07-23T11:00:00.000Z",
    };

    await repo.salvar(tarefa1);
    await repo.salvar(tarefa2);

    const tarefas = await repo.listarTodas();

    expect(tarefas).toEqual([tarefa1, tarefa2]);
  });
});
