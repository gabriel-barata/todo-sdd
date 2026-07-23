# Implementation Plan: Criar e Listar Tarefas

**Branch**: `001-criar-listar-tarefas` | **Date**: 2026-07-23 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-criar-listar-tarefas/spec.md`

**Note**: This template is filled in by the `/speckit-plan` command; its definition describes the execution workflow.

## Summary

Permitir que um único usuário crie tarefas (título obrigatório e único, descrição opcional)
e visualize a lista completa das tarefas já criadas. Abordagem técnica: aplicação web local
em Node.js/TypeScript com arquitetura em camadas (domínio, aplicação, infraestrutura,
interface HTTP + página estática), persistindo as tarefas em um arquivo JSON local, sem
banco de dados, autenticação ou sincronização.

## Technical Context

**Language/Version**: TypeScript 5.x sobre Node.js 20 LTS

**Primary Dependencies**: Express (servidor HTTP mínimo + arquivos estáticos); nenhuma
dependência de front-end framework (HTML/CSS/JS puros)

**Storage**: Arquivo JSON local (`data/tasks.json`), acessado através de um repositório de
infraestrutura com escrita atômica (arquivo temporário + rename)

**Testing**: Vitest (testes unitários de domínio/aplicação e testes de integração do
repositório); Supertest para testes de contrato dos endpoints HTTP

**Target Platform**: Execução local via Node.js, acessada pelo navegador (`localhost`);
sem requisito de plataforma específica além de Node.js 20+ instalado

**Project Type**: Web application (projeto único, sem separação backend/frontend em pastas
distintas — front-end é um punhado de arquivos estáticos servidos pelo próprio backend)

**Performance Goals**: Resposta da criação e da listagem em menos de 200ms localmente
(escopo pessoal, sem carga concorrente relevante) — suficiente para atender SC-001 e SC-005

**Constraints**: Aplicação single-user, sem autenticação; deve funcionar totalmente offline
(sem dependência de serviços externos); volume de dados pequeno (uso pessoal)

**Scale/Scope**: Um único usuário, ordem de dezenas a poucas centenas de tarefas; 2
endpoints HTTP (criar, listar) e 1 tela (formulário de criação + lista)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| # | Princípio | Status | Como é atendido |
|---|-----------|--------|------------------|
| I | Arquitetura em Camadas | PASS | `domain` não depende de `application`/`infrastructure`/`interface`; dependências apontam para dentro; composição (wiring) ocorre apenas em `server.ts` |
| II | Lógica de Negócio Isolada | PASS | Regras de obrigatoriedade, unicidade e limite de caracteres vivem em `domain`/`application`; `interface/http` só traduz requisição HTTP ↔ chamada de use case e a página estática só coleta input e exibe resultado |
| III | Erro como Valor | PASS | Use cases retornam um tipo `Result<T, ErroDominio>` (união discriminada); exceções ficam restritas a falhas inesperadas de I/O no repositório de arquivo |
| IV | Desenvolvimento Guiado por Testes | PASS | Tasks (fase seguinte) seguirão ciclo teste-antes-de-implementação para regras de domínio e use cases; testes de contrato cobrem os endpoints |
| V | Simplicidade | PASS | Sem banco de dados, sem autenticação, sem framework de front-end, sem abstrações além das 4 camadas exigidas; escopo restrito ao que o spec pede |
| VI | Agnosticismo Tecnológico | N/A (gate de conteúdo da constitution, não do plano) | A escolha de Node.js/TypeScript/Express/JSON foi feita aqui no Plan, não na constitution |

Nenhuma violação identificada — Complexity Tracking não se aplica.

**Re-check pós-Phase 1**: `data-model.md`, `contracts/tasks-api.md` e `quickstart.md`
confirmam a mesma separação de camadas (regras de validação e unicidade descritas como
responsabilidade do `domain`, contrato HTTP mapeando erros de negócio para `400` sem
exceções) — nenhuma nova violação introduzida pelo design detalhado.

## Project Structure

### Documentation (this feature)

```text
specs/001-criar-listar-tarefas/
├── plan.md              # This file (/speckit-plan command output)
├── research.md          # Phase 0 output (/speckit-plan command)
├── data-model.md        # Phase 1 output (/speckit-plan command)
├── quickstart.md        # Phase 1 output (/speckit-plan command)
├── contracts/           # Phase 1 output (/speckit-plan command)
│   └── tasks-api.md
└── tasks.md             # Phase 2 output (/speckit-tasks command - NOT created by /speckit-plan)
```

### Source Code (repository root)

```text
src/
├── domain/
│   └── tarefa.ts                    # Entidade Tarefa + regras de validação puras
├── application/
│   ├── criar-tarefa.ts              # Use case: criar tarefa (Result<Tarefa, ErroCriarTarefa>)
│   ├── listar-tarefas.ts            # Use case: listar tarefas
│   └── tarefa-repositorio.ts        # Interface do repositório (porta), usada pelos use cases
├── infrastructure/
│   └── tarefa-arquivo-repositorio.ts # Implementação do repositório sobre data/tasks.json
├── interface/
│   └── http/
│       ├── app.ts                   # Configuração do Express (rotas + estáticos)
│       ├── tarefas-controller.ts    # Tradução HTTP ↔ use cases
│       └── public/
│           ├── index.html           # Formulário de criação + lista de tarefas
│           ├── app.js               # Chamadas fetch à API + renderização
│           └── styles.css
└── server.ts                        # Ponto de entrada: composição das dependências

tests/
├── unit/          # domain (regras de validação) e application (use cases com repo fake)
├── integration/   # infrastructure (repositório de arquivo real, em diretório temporário)
└── contract/      # HTTP (Supertest contra src/interface/http/app.ts)

data/
└── tasks.json      # Arquivo de dados em runtime (gitignored, não versionado)
```

**Structure Decision**: Projeto único (não há divisão em pacotes/apps separados), com a
separação de camadas exigida pela constitution expressa em pastas dentro de `src/`:
`domain` (sem dependências de fora), `application` (orquestra `domain` via a porta
`tarefa-repositorio.ts`), `infrastructure` (implementa a porta persistindo em
`data/tasks.json`) e `interface/http` (Express + página estática, única camada que conhece
HTTP). A composição concreta das dependências (qual implementação de repositório é injetada
nos use cases) acontece só em `server.ts`, na borda da aplicação, conforme o Princípio I.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

Não se aplica — nenhuma violação da constitution foi identificada nesta feature.
