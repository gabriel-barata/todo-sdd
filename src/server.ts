import path from "node:path";
import { fileURLToPath } from "node:url";
import { criarApp } from "./interface/http/app.js";
import { TarefaArquivoRepositorio } from "./infrastructure/tarefa-arquivo-repositorio.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const caminhoArquivoDados = path.join(__dirname, "..", "data", "tasks.json");
const repositorio = new TarefaArquivoRepositorio(caminhoArquivoDados);
const app = criarApp(repositorio);

const porta = process.env.PORT ? Number(process.env.PORT) : 3000;

app.listen(porta, () => {
  console.log(`Servidor rodando em http://localhost:${porta}`);
});
