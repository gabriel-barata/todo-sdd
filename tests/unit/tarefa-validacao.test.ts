import { describe, expect, it } from "vitest";
import { validarTitulo, validarDescricao, normalizarTitulo } from "../../src/domain/tarefa.js";

describe("validarTitulo", () => {
  it("recusa título vazio", () => {
    expect(validarTitulo("")).toBe("TITULO_OBRIGATORIO");
  });

  it("recusa título contendo apenas espaços em branco", () => {
    expect(validarTitulo("   ")).toBe("TITULO_OBRIGATORIO");
  });

  it("recusa título com mais de 100 caracteres (após trim)", () => {
    expect(validarTitulo("a".repeat(101))).toBe("TITULO_MUITO_LONGO");
  });

  it("aceita título com exatamente 100 caracteres", () => {
    expect(validarTitulo("a".repeat(100))).toBeNull();
  });

  it("aceita título válido", () => {
    expect(validarTitulo("Comprar pão")).toBeNull();
  });
});

describe("validarDescricao", () => {
  it("recusa descrição com mais de 500 caracteres (após trim)", () => {
    expect(validarDescricao("a".repeat(501))).toBe("DESCRICAO_MUITO_LONGA");
  });

  it("aceita descrição com exatamente 500 caracteres", () => {
    expect(validarDescricao("a".repeat(500))).toBeNull();
  });

  it("aceita descrição vazia", () => {
    expect(validarDescricao("")).toBeNull();
  });
});

describe("normalizarTitulo", () => {
  it("ignora maiúsculas/minúsculas e espaços nas extremidades", () => {
    expect(normalizarTitulo("  comprar PÃO  ")).toBe(normalizarTitulo("Comprar pão"));
  });

  it("diferencia títulos com conteúdo distinto", () => {
    expect(normalizarTitulo("Comprar pão")).not.toBe(normalizarTitulo("Comprar leite"));
  });
});
