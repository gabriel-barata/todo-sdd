# Contrato HTTP: Tarefas

Interface exposta por `src/interface/http` ao front-end estático (`public/app.js`). Formato
de payload: JSON (`Content-Type: application/json`).

## POST /api/tasks

Cria uma nova tarefa (User Story 1 e 3).

**Request body**:

```json
{
  "titulo": "Comprar pão",
  "descricao": "Padaria da esquina"
}
```

- `titulo`: string, obrigatório.
- `descricao`: string, opcional (omitido ou `""` equivale a sem descrição).

**Respostas**:

| Status | Quando | Body |
|--------|--------|------|
| `201 Created` | Tarefa criada com sucesso | `{ "id": "...", "titulo": "...", "descricao": "...", "criadoEm": "..." }` |
| `400 Bad Request` | `titulo` vazio/só espaços | `{ "error": "TITULO_OBRIGATORIO" }` |
| `400 Bad Request` | `titulo` já existe (normalizado) | `{ "error": "TITULO_DUPLICADO" }` |
| `400 Bad Request` | `titulo` acima de 100 caracteres | `{ "error": "TITULO_MUITO_LONGO" }` |
| `400 Bad Request` | `descricao` acima de 500 caracteres | `{ "error": "DESCRICAO_MUITO_LONGA" }` |

Referência das regras de validação: [data-model.md](../data-model.md).

## GET /api/tasks

Lista todas as tarefas já criadas (User Story 2).

**Resposta**:

| Status | Quando | Body |
|--------|--------|------|
| `200 OK` | Sempre (lista pode ser vazia) | `{ "tasks": [ { "id": "...", "titulo": "...", "descricao": "...", "criadoEm": "..." }, ... ] }` |

- `tasks` vem ordenado por `criadoEm` ascendente (mais antiga primeiro), conforme FR-004.
- Lista vazia (`"tasks": []`) é a resposta esperada quando nenhuma tarefa foi criada ainda
  (FR-005) — o front-end é responsável por exibir a indicação de lista vazia nesse caso.
