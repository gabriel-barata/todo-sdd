import { readFile, writeFile, rename, mkdir } from "node:fs/promises";
import path from "node:path";
import type { Tarefa } from "../domain/tarefa.js";
import type { TarefaRepositorio } from "../application/tarefa-repositorio.js";

interface ArquivoDados {
  tasks: Tarefa[];
}

export class TarefaArquivoRepositorio implements TarefaRepositorio {
  constructor(private readonly caminhoArquivo: string) {}

  async listarTodas(): Promise<Tarefa[]> {
    const dados = await this.ler();
    return dados.tasks;
  }

  async salvar(tarefa: Tarefa): Promise<void> {
    const dados = await this.ler();
    dados.tasks.push(tarefa);
    await this.escrever(dados);
  }

  private async ler(): Promise<ArquivoDados> {
    try {
      const conteudo = await readFile(this.caminhoArquivo, "utf-8");
      return JSON.parse(conteudo) as ArquivoDados;
    } catch (erro) {
      if ((erro as NodeJS.ErrnoException).code === "ENOENT") {
        return { tasks: [] };
      }
      throw erro;
    }
  }

  private async escrever(dados: ArquivoDados): Promise<void> {
    const diretorio = path.dirname(this.caminhoArquivo);
    await mkdir(diretorio, { recursive: true });

    const arquivoTemporario = `${this.caminhoArquivo}.${process.pid}.${Date.now()}.tmp`;
    await writeFile(arquivoTemporario, JSON.stringify(dados, null, 2), "utf-8");
    await rename(arquivoTemporario, this.caminhoArquivo);
  }
}
