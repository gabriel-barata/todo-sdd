export interface Tarefa {
  id: string;
  titulo: string;
  descricao: string;
  criadoEm: string;
}

export type ErroCriarTarefa =
  | "TITULO_OBRIGATORIO"
  | "TITULO_DUPLICADO"
  | "TITULO_MUITO_LONGO"
  | "DESCRICAO_MUITO_LONGA";

const TITULO_MAX_CARACTERES = 100;
const DESCRICAO_MAX_CARACTERES = 500;

export function normalizarTitulo(titulo: string): string {
  return titulo.trim().toLowerCase();
}

export function validarTitulo(titulo: string): ErroCriarTarefa | null {
  const tituloTrim = titulo.trim();

  if (tituloTrim.length === 0) {
    return "TITULO_OBRIGATORIO";
  }

  if (tituloTrim.length > TITULO_MAX_CARACTERES) {
    return "TITULO_MUITO_LONGO";
  }

  return null;
}

export function validarDescricao(descricao: string): ErroCriarTarefa | null {
  if (descricao.trim().length > DESCRICAO_MAX_CARACTERES) {
    return "DESCRICAO_MUITO_LONGA";
  }

  return null;
}
