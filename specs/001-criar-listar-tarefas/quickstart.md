# Quickstart: Criar e Listar Tarefas

Guia para validar a feature de ponta a ponta após a implementação (ver
[tasks.md](./tasks.md) para as tarefas de implementação, geradas por `/speckit-tasks`).

## Pré-requisitos

- Node.js 20 LTS ou superior instalado.
- Dependências do projeto instaladas (`npm install`).

## Rodando a aplicação

```bash
npm run dev
```

O servidor sobe em `http://localhost:3000` (ou porta configurada), servindo a página em
`/` e a API em `/api/tasks`.

## Rodando os testes automatizados

```bash
npm test
```

Deve executar os testes unitários (`domain`, `application`), de integração
(`infrastructure`) e de contrato (`interface/http`) descritos em [plan.md](./plan.md).

## Cenários de validação manual

Cada cenário referencia o Acceptance Scenario correspondente em [spec.md](./spec.md).

### 1. Criar uma tarefa válida (User Story 1, cenário 1)

```bash
curl -s -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"titulo": "Comprar pão", "descricao": "Padaria da esquina"}'
```

**Esperado**: `201 Created` com a tarefa criada (ver
[contracts/tasks-api.md](./contracts/tasks-api.md)).

### 2. Criar tarefa só com título (User Story 1, cenário 3)

```bash
curl -s -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"titulo": "Estudar TypeScript"}'
```

**Esperado**: `201 Created`, `descricao` vazia.

### 3. Listar tarefas (User Story 2)

```bash
curl -s http://localhost:3000/api/tasks
```

**Esperado**: `200 OK` com `tasks` contendo as tarefas criadas, ordenadas da mais antiga
para a mais recente. Se nenhuma tarefa foi criada ainda, `tasks` é `[]` e a interface web
(`/`) exibe uma indicação de lista vazia.

### 4. Rejeitar título em branco (User Story 3, cenário 1)

```bash
curl -s -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"titulo": "   "}'
```

**Esperado**: `400 Bad Request`, `{ "error": "TITULO_OBRIGATORIO" }`.

### 5. Rejeitar título duplicado (User Story 3, cenário 2)

Repita a chamada do cenário 1 (ou variando maiúsculas/espaços, ex.: `"  comprar PÃO  "`).

**Esperado**: `400 Bad Request`, `{ "error": "TITULO_DUPLICADO" }`.

### 6. Rejeitar título acima de 100 caracteres

```bash
curl -s -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d "{\"titulo\": \"$(python3 -c 'print("a"*101)')\"}"
```

**Esperado**: `400 Bad Request`, `{ "error": "TITULO_MUITO_LONGO" }`.

### 7. Interface web

Abrir `http://localhost:3000` no navegador, preencher o formulário e confirmar que:
- A tarefa criada aparece na lista sem necessidade de recarregar a página manualmente
  (SC-005).
- Tentar submeter com título vazio ou duplicado exibe a mensagem de erro correspondente sem
  criar a tarefa.
