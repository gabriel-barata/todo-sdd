const MENSAGENS_ERRO = {
  TITULO_OBRIGATORIO: "O título é obrigatório.",
  TITULO_DUPLICADO: "Já existe uma tarefa com esse título.",
  TITULO_MUITO_LONGO: "O título pode ter no máximo 100 caracteres.",
  DESCRICAO_MUITO_LONGA: "A descrição pode ter no máximo 500 caracteres.",
};

const form = document.getElementById("form-criar-tarefa");
const erroEl = document.getElementById("erro-criar-tarefa");
const listaEl = document.getElementById("lista-tarefas");
const listaVaziaEl = document.getElementById("lista-vazia");

function renderizarTarefas(tarefas) {
  listaEl.innerHTML = "";
  listaVaziaEl.hidden = tarefas.length > 0;

  for (const tarefa of tarefas) {
    const item = document.createElement("li");

    const titulo = document.createElement("strong");
    titulo.textContent = tarefa.titulo;
    item.appendChild(titulo);

    if (tarefa.descricao) {
      const descricao = document.createElement("span");
      descricao.textContent = tarefa.descricao;
      item.appendChild(descricao);
    }

    listaEl.appendChild(item);
  }
}

async function carregarTarefas() {
  const resposta = await fetch("/api/tasks");
  const corpo = await resposta.json();
  renderizarTarefas(corpo.tasks);
}

form.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  erroEl.hidden = true;

  const titulo = form.titulo.value;
  const descricao = form.descricao.value;

  const resposta = await fetch("/api/tasks", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ titulo, descricao }),
  });

  if (resposta.ok) {
    form.reset();
    await carregarTarefas();
    return;
  }

  const corpo = await resposta.json();
  erroEl.textContent =
    MENSAGENS_ERRO[corpo.error] ?? "Não foi possível criar a tarefa.";
  erroEl.hidden = false;
});

carregarTarefas();
