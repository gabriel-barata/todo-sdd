# Data Model: Criar e Listar Tarefas

## Entidade: Tarefa

Representa um item de afazer pessoal (ver spec, seção Key Entities).

| Campo | Tipo | Obrigatório | Regras |
|-------|------|-------------|--------|
| `id` | string (UUID v4) | Sim (gerado pelo sistema) | Identificador interno único, gerado na criação; nunca informado pelo usuário |
| `titulo` | string | Sim | Após remover espaços nas extremidades (trim): não pode ficar vazio (FR-002); no máximo 100 caracteres (FR-008); único entre as tarefas existentes, comparando de forma normalizada — sem distinção de maiúsculas/minúsculas e sem espaços nas extremidades (FR-003) |
| `descricao` | string | Não (default: `""`) | Após trim: no máximo 500 caracteres (FR-008); sem outra validação de conteúdo |
| `criadoEm` | string (ISO 8601, UTC) | Sim (gerado pelo sistema) | Timestamp de criação; usado como critério de ordenação da lista (mais antiga primeiro — FR-004) |

### Regras de validação (aplicadas na criação, camada `domain`)

1. `titulo.trim().length > 0` — caso contrário, erro `TITULO_OBRIGATORIO` (FR-002).
2. `titulo.trim().length <= 100` — caso contrário, erro `TITULO_MUITO_LONGO` (FR-008).
3. `descricao.trim().length <= 500` — caso contrário, erro `DESCRICAO_MUITO_LONGA` (FR-008).
4. Não deve existir outra tarefa cujo `titulo.trim().toLowerCase()` seja igual ao da nova
   tarefa — caso contrário, erro `TITULO_DUPLICADO` (FR-003).

Essas regras são avaliadas nesta ordem pelo use case `criar-tarefa`; a primeira que falhar
determina o erro retornado (não há acumulação de múltiplos erros nesta funcionalidade).

### Estado e ciclo de vida

Não há transições de estado: uma tarefa, uma vez criada, permanece inalterada e visível
indefinidamente. Não existem operações de conclusão, edição ou exclusão nesta funcionalidade
(FR-007) — a entidade é efetivamente imutável após a criação.

### Relacionamentos

Nenhum. `Tarefa` é uma entidade independente, sem referência a usuários, categorias ou
qualquer outra entidade (fora de escopo).

### Ordenação para listagem

A listagem (`listar-tarefas` use case) retorna as tarefas ordenadas por `criadoEm` ascendente
(mais antiga primeiro), conforme FR-004.

## Forma de persistência (infraestrutura)

Arquivo `data/tasks.json` contendo:

```json
{
  "tasks": [
    {
      "id": "3f2b1c4a-...",
      "titulo": "Comprar pão",
      "descricao": "",
      "criadoEm": "2026-07-23T13:45:00.000Z"
    }
  ]
}
```

A verificação de duplicidade e a ordenação são responsabilidade do `domain`/`application`,
não do formato de armazenamento — o repositório apenas lê e grava o array completo.
