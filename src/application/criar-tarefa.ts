import { randomUUID } from "node:crypto";
import type { Tarefa, ErroCriarTarefa } from "../domain/tarefa.js";
import { validarTitulo, validarDescricao, normalizarTitulo } from "../domain/tarefa.js";
import type { TarefaRepositorio } from "./tarefa-repositorio.js";

export type Result<T, E> = { ok: true; value: T } | { ok: false; error: E };

export type { ErroCriarTarefa };

export interface CriarTarefaInput {
  titulo: string;
  descricao?: string;
}

export class CriarTarefa {
  constructor(private readonly repositorio: TarefaRepositorio) {}

  async executar(input: CriarTarefaInput): Promise<Result<Tarefa, ErroCriarTarefa>> {
    const titulo = input.titulo ?? "";
    const descricao = input.descricao ?? "";

    const erroTitulo = validarTitulo(titulo);
    if (erroTitulo) {
      return { ok: false, error: erroTitulo };
    }

    const erroDescricao = validarDescricao(descricao);
    if (erroDescricao) {
      return { ok: false, error: erroDescricao };
    }

    const existentes = await this.repositorio.listarTodas();
    const tituloDuplicado = existentes.some(
      (existente) => normalizarTitulo(existente.titulo) === normalizarTitulo(titulo),
    );
    if (tituloDuplicado) {
      return { ok: false, error: "TITULO_DUPLICADO" };
    }

    const tarefa: Tarefa = {
      id: randomUUID(),
      titulo: titulo.trim(),
      descricao: descricao.trim(),
      criadoEm: new Date().toISOString(),
    };

    await this.repositorio.salvar(tarefa);

    return { ok: true, value: tarefa };
  }
}
