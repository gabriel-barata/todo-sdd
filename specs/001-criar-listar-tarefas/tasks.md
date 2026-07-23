---

description: "Task list for Criar e Listar Tarefas"
---

# Tasks: Criar e Listar Tarefas

**Input**: Design documents from `/specs/001-criar-listar-tarefas/`

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/tasks-api.md](./contracts/tasks-api.md), [quickstart.md](./quickstart.md)

**Tests**: Incluídos — a constitution do projeto (Princípio IV, Desenvolvimento Guiado por
Testes) exige que todo comportamento novo seja especificado por testes automatizados antes
ou durante a implementação. Os testes de cada fase MUST ser escritos primeiro e MUST falhar
antes da implementação correspondente.

**Organization**: Tarefas agrupadas por user story (spec.md) para permitir implementação e
teste independentes de cada uma.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Pode rodar em paralelo (arquivos diferentes, sem dependência entre si)
- **[Story]**: User story a que a tarefa pertence (US1, US2, US3)
- Caminhos de arquivo exatos incluídos em cada descrição

## Path Conventions

Projeto único (ver plan.md § Project Structure): `src/` e `tests/` na raiz do repositório.

```text
src/domain/tarefa.ts
src/application/{criar-tarefa.ts,listar-tarefas.ts,tarefa-repositorio.ts}
src/infrastructure/tarefa-arquivo-repositorio.ts
src/interface/http/{app.ts,tarefas-controller.ts,public/{index.html,app.js,styles.css}}
src/server.ts
tests/{unit,integration,contract}/
data/tasks.json
```

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Inicialização do projeto Node.js/TypeScript

- [X] T001 Criar estrutura de diretórios per plan.md (`src/domain`, `src/application`,
      `src/infrastructure`, `src/interface/http/public`, `tests/unit`, `tests/integration`,
      `tests/contract`, `data/`) e um `.gitignore` na raiz excluindo `node_modules/` e
      `data/tasks.json`
- [X] T002 Inicializar projeto Node.js/TypeScript: `package.json` com dependências
      `express`, `uuid`; devDependencies `typescript`, `vitest`, `supertest`,
      `@types/express`, `@types/node`, `@types/supertest`, `tsx`; `tsconfig.json` (target
      Node 20, ESM, strict mode); scripts `dev` (`tsx watch src/server.ts`), `build`
      (`tsc`), `test` (`vitest run`)
- [X] T003 [P] Configurar `vitest.config.ts` na raiz apontando para `tests/unit`,
      `tests/integration` e `tests/contract`

**Checkpoint**: Projeto inicializável (`npm install` funciona); nenhuma lógica ainda.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Entidade, porta de repositório e infraestrutura HTTP compartilhadas por todas
as user stories

**⚠️ CRITICAL**: Nenhuma user story pode começar antes desta fase estar completa

- [X] T004 [P] Criar interface da entidade `Tarefa` (`id: string`, `titulo: string`,
      `descricao: string`, `criadoEm: string`) em `src/domain/tarefa.ts`, conforme
      data-model.md
- [X] T005 Criar interface de porta `TarefaRepositorio` (`listarTodas(): Promise<Tarefa[]>`,
      `salvar(tarefa: Tarefa): Promise<void>`) em `src/application/tarefa-repositorio.ts`
      (depende de T004)
- [X] T006 [P] Escrever teste de integração para `TarefaArquivoRepositorio` em
      `tests/integration/tarefa-arquivo-repositorio.test.ts` — salvar tarefas em um
      diretório temporário, ler de volta e confirmar persistência entre instâncias
      (escrever primeiro; deve falhar até T007)
- [X] T007 Implementar `TarefaArquivoRepositorio` em
      `src/infrastructure/tarefa-arquivo-repositorio.ts`, persistindo em `data/tasks.json`
      com escrita atômica (arquivo temporário + `rename`) (depende de T005, T006)
- [X] T008 Configurar esqueleto do Express em `src/interface/http/app.ts` (body parser
      JSON, servir estáticos de `src/interface/http/public`, ponto de montagem para rotas
      `/api/tasks` sem handlers ainda)
- [X] T009 Criar ponto de entrada em `src/server.ts`, injetando `TarefaArquivoRepositorio`
      e subindo o app do Express na porta `3000` (ou `process.env.PORT`) (depende de T007,
      T008)

**Checkpoint**: Fundação pronta — implementação das user stories pode começar

---

## Phase 3: User Story 1 - Criar uma nova tarefa (Priority: P1) 🎯 MVP

**Goal**: Usuário consegue criar uma tarefa informando título (obrigatório) e descrição
(opcional), com id e data de criação gerados pelo sistema.

**Independent Test**: Preencher título (e opcionalmente descrição) e confirmar a criação; o
teste passa se a tarefa passar a existir no sistema (ver spec.md § User Story 1).

### Tests for User Story 1 ⚠️

> Escrever estes testes primeiro; devem falhar antes da implementação abaixo

- [X] T010 [P] [US1] Teste unitário do use case `CriarTarefa` (caminho feliz) em
      `tests/unit/criar-tarefa.test.ts`, usando um repositório fake: cria tarefa com título
      e descrição, cria tarefa só com título (descrição vira `""`), confirma `id` (UUID) e
      `criadoEm` (ISO 8601) gerados
- [X] T011 [P] [US1] Teste de contrato para `POST /api/tasks` (caminho feliz) em
      `tests/contract/tasks-post.test.ts` contra `src/interface/http/app.ts`: título +
      descrição retorna `201` com o corpo esperado; só título retorna `201` com
      `descricao: ""` (ver contracts/tasks-api.md)

### Implementation for User Story 1

- [X] T012 [US1] Definir tipo `Result<T, E>` (união discriminada) e o tipo `ErroCriarTarefa`
      (`"TITULO_OBRIGATORIO" | "TITULO_DUPLICADO" | "TITULO_MUITO_LONGO" |
      "DESCRICAO_MUITO_LONGA"`) em `src/application/criar-tarefa.ts`
- [X] T013 [US1] Implementar o use case `CriarTarefa` em `src/application/criar-tarefa.ts`:
      gera `id` (UUID v4) e `criadoEm` (ISO 8601 UTC), chama `repo.salvar`, retorna
      `Result` de sucesso com a tarefa criada — sem validação de negócio ainda (adicionada
      na User Story 3) (depende de T010, T012)
- [X] T014 [US1] Implementar handler de `POST /api/tasks` em
      `src/interface/http/tarefas-controller.ts`, chamando `CriarTarefa` e retornando `201`
      com a tarefa em caso de sucesso (depende de T013)
- [X] T015 [US1] Registrar a rota `POST /api/tasks` em `src/interface/http/app.ts` e
      injetar o use case `CriarTarefa` (com `TarefaArquivoRepositorio`) a partir de
      `src/server.ts` (depende de T008, T009, T014)
- [X] T016 [P] [US1] Criar formulário de criação (campos título e descrição, botão de
      confirmar) em `src/interface/http/public/index.html`
- [X] T017 [US1] Implementar chamada `fetch POST` ao submeter o formulário e feedback
      básico de sucesso em `src/interface/http/public/app.js` (depende de T015, T016)
- [X] T018 [P] [US1] Estilização mínima do formulário em
      `src/interface/http/public/styles.css`

**Checkpoint**: User Story 1 funcional de ponta a ponta (API e UI) — tarefas podem ser
criadas, ainda sem as regras de validação da User Story 3.

---

## Phase 4: User Story 2 - Visualizar todas as tarefas criadas (Priority: P1)

**Goal**: Usuário consegue ver a lista completa de tarefas já criadas, ordenada da mais
antiga para a mais recente, com indicação clara quando a lista está vazia.

**Independent Test**: Acessar a lista de tarefas e verificar se todas as tarefas
previamente criadas (título e descrição) são exibidas, na ordem correta (ver spec.md § User
Story 2).

### Tests for User Story 2 ⚠️

> Escrever estes testes primeiro; devem falhar antes da implementação abaixo

- [X] T019 [P] [US2] Teste unitário do use case `ListarTarefas` em
      `tests/unit/listar-tarefas.test.ts`, usando um repositório fake: retorna lista vazia
      quando não há tarefas; retorna tarefas ordenadas por `criadoEm` ascendente quando há
      múltiplas
- [X] T020 [P] [US2] Teste de contrato para `GET /api/tasks` em
      `tests/contract/tasks-get.test.ts` contra `src/interface/http/app.ts`: `200` com
      `tasks: []` quando vazio; `200` com tarefas na ordem de criação quando populado (ver
      contracts/tasks-api.md)

### Implementation for User Story 2

- [X] T021 [US2] Implementar o use case `ListarTarefas` em
      `src/application/listar-tarefas.ts`: chama `repo.listarTodas()` e ordena por
      `criadoEm` ascendente (depende de T019)
- [X] T022 [US2] Implementar handler de `GET /api/tasks` em
      `src/interface/http/tarefas-controller.ts`, retornando `200` com `{ tasks: [...] }`
      (depende de T021)
- [X] T023 [US2] Registrar a rota `GET /api/tasks` em `src/interface/http/app.ts` e
      injetar o use case `ListarTarefas` a partir de `src/server.ts` (depende de T022)
- [X] T024 [US2] Renderizar a lista de tarefas e a indicação de lista vazia em
      `src/interface/http/public/index.html`/`app.js`; recarregar a lista automaticamente
      após uma criação bem-sucedida, sem exigir refresh manual (SC-005) (depende de T023,
      T017)

**Checkpoint**: User Stories 1 e 2 funcionam juntas — MVP completo (criar + listar).

---

## Phase 5: User Story 3 - Impedir criação de tarefa com título inválido ou duplicado (Priority: P2)

**Goal**: Impedir a criação de tarefas com título vazio, título duplicado (comparação
normalizada) ou acima dos limites de caracteres, informando o motivo da recusa.

**Independent Test**: Tentar criar uma tarefa com título em branco e, em seguida, com um
título já existente; o teste passa se ambas as tentativas forem recusadas com uma mensagem
explicando o motivo (ver spec.md § User Story 3).

### Tests for User Story 3 ⚠️

> Escrever estes testes primeiro; devem falhar contra a implementação permissiva das fases
> anteriores

- [X] T025 [P] [US3] Teste unitário das regras de validação de domínio em
      `tests/unit/tarefa-validacao.test.ts`: título vazio/só espaços, título com mais de
      100 caracteres, descrição com mais de 500 caracteres (todos após `trim`)
- [X] T026 [P] [US3] Estender `tests/unit/criar-tarefa.test.ts` com casos do use case
      `CriarTarefa` (repositório fake) retornando cada variante de `ErroCriarTarefa`,
      incluindo duplicidade de título ignorando maiúsculas/minúsculas e espaços nas
      extremidades (ex.: "Comprar pão" vs. "  comprar PÃO  ")
- [X] T027 [P] [US3] Teste de contrato para respostas `400` de `POST /api/tasks` em
      `tests/contract/tasks-post-validation.test.ts`: `TITULO_OBRIGATORIO`,
      `TITULO_DUPLICADO`, `TITULO_MUITO_LONGO`, `DESCRICAO_MUITO_LONGA` (ver
      contracts/tasks-api.md)

### Implementation for User Story 3

- [X] T028 [US3] Implementar funções puras de validação (`validarTitulo`,
      `validarDescricao`) em `src/domain/tarefa.ts` — trim, obrigatoriedade e limites de
      100/500 caracteres (depende de T025)
- [X] T029 [US3] Adicionar as validações e a checagem de duplicidade (via
      `repo.listarTodas()`, comparação `titulo.trim().toLowerCase()`) ao use case
      `CriarTarefa` em `src/application/criar-tarefa.ts`, na ordem definida em
      data-model.md (obrigatório → tamanho do título → tamanho da descrição → duplicado),
      retornando `Result` de erro com o código apropriado (depende de T026, T028)
- [X] T030 [US3] Mapear cada `ErroCriarTarefa` para `400` com corpo `{ "error": "CODIGO" }`
      em `src/interface/http/tarefas-controller.ts` (depende de T027, T029)
- [X] T031 [US3] Exibir mensagem de erro inline ao falhar a submissão do formulário (sem
      criar a tarefa) em `src/interface/http/public/app.js` (depende de T030)

**Checkpoint**: Todas as user stories funcionam de forma independente; spec.md totalmente
coberta.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Validação end-to-end e conformidade com a constitution

- [X] T032 [P] Executar manualmente os cenários 1–7 de quickstart.md contra o servidor
      rodando (`npm run dev`)
- [X] T033 [P] Rodar a suíte completa (`npm test`) e confirmar que todos os testes
      unitários, de integração e de contrato passam
- [X] T034 Verificar manualmente os tempos de resposta de criação e listagem
      (`curl -w`) contra SC-001 (<15s fluxo de criação) e SC-005 (<1s até a tarefa aparecer
      na lista)
- [X] T035 Revisar conformidade com o Princípio I (Arquitetura em Camadas): confirmar que
      `src/domain` não importa nada de `src/application`, `src/infrastructure` ou
      `src/interface`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: Sem dependências — pode começar imediatamente
- **Foundational (Phase 2)**: Depende da conclusão do Setup — BLOQUEIA todas as user
  stories
- **User Story 1 (Phase 3)**: Depende apenas do Foundational
- **User Story 2 (Phase 4)**: Depende apenas do Foundational; reutiliza a renderização de
  lista/refresh que se apoia na UI criada em T016/T017 (US1), mas o use case e o endpoint
  em si são independentes
- **User Story 3 (Phase 5)**: Depende do Foundational e modifica arquivos criados na User
  Story 1 (`src/application/criar-tarefa.ts`, `src/interface/http/tarefas-controller.ts`,
  `public/app.js`) — deve ser feita depois da User Story 1 estar implementada
- **Polish (Phase 6)**: Depende de todas as user stories desejadas estarem completas

### User Story Dependencies

- **User Story 1 (P1)**: Nenhuma dependência de outra story
- **User Story 2 (P1)**: Nenhuma dependência de negócio de US1; a tarefa de UI (T024)
  depende do markup/JS criados em US1 (T016/T017) por estarem no mesmo arquivo
- **User Story 3 (P2)**: Depende da User Story 1 já existir (adiciona validação ao mesmo
  use case/endpoint/UI); não depende da User Story 2

### Within Each User Story

- Testes escritos e falhando antes da implementação
- Entidade/tipos antes de use cases
- Use cases antes de handlers HTTP
- Handlers HTTP antes de wiring de rotas
- Backend antes da integração com o front-end estático

### Parallel Opportunities

- T003 pode rodar em paralelo com o restante do Setup
- T004 e T006 (Foundational) podem rodar em paralelo entre si
- Dentro de cada user story, as tarefas de teste marcadas [P] podem rodar em paralelo
- T016 e T018 (US1) podem rodar em paralelo entre si e com os testes de T010/T011
- T025, T026 e T027 (US3) podem rodar em paralelo entre si
- T032 e T033 (Polish) podem rodar em paralelo

---

## Parallel Example: User Story 1

```bash
# Testes da User Story 1 em paralelo:
Task: "Teste unitário do use case CriarTarefa em tests/unit/criar-tarefa.test.ts"
Task: "Teste de contrato POST /api/tasks em tests/contract/tasks-post.test.ts"

# Front-end estático da User Story 1 em paralelo:
Task: "Formulário de criação em src/interface/http/public/index.html"
Task: "Estilização em src/interface/http/public/styles.css"
```

## Parallel Example: User Story 3

```bash
# Testes da User Story 3 em paralelo:
Task: "Testes de validação de domínio em tests/unit/tarefa-validacao.test.ts"
Task: "Testes de erro do CriarTarefa em tests/unit/criar-tarefa.test.ts"
Task: "Testes de contrato 400 em tests/contract/tasks-post-validation.test.ts"
```

---

## Implementation Strategy

### MVP First (User Stories 1 + 2)

1. Completar Phase 1: Setup
2. Completar Phase 2: Foundational (bloqueia todas as stories)
3. Completar Phase 3: User Story 1 (criar tarefa, caminho feliz)
4. Completar Phase 4: User Story 2 (listar tarefas)
5. **PARAR e VALIDAR**: rodar quickstart.md cenários 1–3 e 7 manualmente
6. Neste ponto já existe um MVP funcional (P1 completo), ainda sem as validações de
   negócio da User Story 3

### Incremental Delivery

1. Setup + Foundational → base pronta
2. User Story 1 → testar isoladamente (criação sempre aceita) → demo
3. User Story 2 → testar isoladamente (listagem, ordenação, estado vazio) → demo (MVP)
4. User Story 3 → testar isoladamente (recusas de título vazio/duplicado/limite) → demo
   (feature completa conforme spec.md)
5. Polish → validação final de ponta a ponta

---

## Notes

- [P] = arquivos diferentes, sem dependência entre as tarefas
- [Story] mapeia a tarefa à user story correspondente para rastreabilidade
- Testes MUST ser escritos antes da implementação e MUST falhar primeiro (Constitution
  Princípio IV)
- User Story 3 modifica arquivos da User Story 1 (mesmo use case/controller/front-end) —
  isso é esperado, pois a validação é parte do mesmo caso de uso `criar-tarefa`; ainda
  assim é testável de forma independente (os testes de US3 falham contra a implementação
  permissiva de US1 até serem implementados)
- Fazer commit após cada tarefa ou grupo lógico de tarefas
