# Phase 0 Research: Criar e Listar Tarefas

Todas as incertezas técnicas foram resolvidas diretamente com o usuário antes da geração
deste documento (stack e mecanismo de persistência). Este documento registra as decisões
resultantes e as alternativas consideradas para as escolhas de implementação derivadas
delas.

## 1. Linguagem e runtime

**Decision**: TypeScript 5.x rodando sobre Node.js 20 LTS.

**Rationale**: Escolhido pelo usuário. Tipagem estática ajuda a expressar as regras de
domínio (ex.: `Result<Tarefa, ErroCriarTarefa>`) de forma explícita e verificável em tempo
de compilação, o que reforça o Princípio III (Erro como Valor) da constitution. Node.js é
uma runtime leve e amplamente disponível para uma aplicação web pessoal local.

**Alternatives considered**: Python + Flask (também oferecido ao usuário como opção
válida, não escolhida); JavaScript puro sem tipos (rejeitado — perde a verificação estática
das regras de domínio).

## 2. Framework web

**Decision**: Express (mínimo, sem plugins além do necessário para JSON body parsing e
arquivos estáticos).

**Rationale**: A funcionalidade expõe apenas 2 operações (criar tarefa, listar tarefas) e 1
página. Express cobre isso com poucas linhas de configuração, sem exigir decisões de
arquitetura adicionais (módulos, DI container, etc.) que frameworks maiores como NestJS
trariam — o que violaria o Princípio V (Simplicidade/YAGNI).

**Alternatives considered**: Fastify (equivalente em simplicidade, porém menos difundido);
módulo `http` nativo do Node (mais boilerplate para roteamento e arquivos estáticos sem
ganho real de simplicidade); NestJS (rejeitado — estrutura de módulos/DI desproporcional
para 2 endpoints).

## 3. Persistência

**Decision**: Arquivo JSON local (`data/tasks.json`), acessado por uma implementação de
repositório em `infrastructure/`, escrevendo de forma atômica (grava em arquivo temporário
e faz `rename` para o destino final, evitando corromper o arquivo em caso de falha no meio
da escrita).

**Rationale**: Escolhido pelo usuário. Atende FR-006 (persistência entre sessões) sem exigir
instalação/configuração de um banco de dados para um app single-user de baixo volume,
alinhado ao Princípio V.

**Alternatives considered**: SQLite (mais robusto para consultas e concorrência, porém
dependência extra não justificada pelo volume/escopo atual — pode ser revisitado se o
escopo crescer); armazenamento apenas em memória (rejeitado — não atende FR-006).

## 4. Testes

**Decision**: Vitest para testes unitários (`domain`, `application` com repositório fake) e
de integração (`infrastructure` com repositório de arquivo real, apontando para um
diretório temporário). Supertest para testes de contrato dos endpoints HTTP em
`interface/http`.

**Rationale**: Vitest tem suporte nativo a TypeScript/ESM sem configuração extra, é rápido e
já é o padrão de facto para projetos Node/TS novos. Supertest permite testar os contratos
HTTP (`contracts/tasks-api.md`) sem subir um servidor real em uma porta de rede.

**Alternatives considered**: Jest (viável, porém exige configuração adicional para
ESM/TypeScript); `node:test` (nativo, mas com ecossistema de mocks/matchers menos maduro).

## 5. Front-end

**Decision**: HTML/CSS/JavaScript estáticos servidos diretamente pelo Express
(`src/interface/http/public/`), sem framework de front-end nem etapa de build.

**Rationale**: A tela é simples — um formulário de criação e uma lista. Introduzir
React/Vue exigiria toolchain de build (bundler, transpiler) sem benefício proporcional ao
escopo, violando o Princípio V. O JavaScript da página consome a API HTTP via `fetch`.

**Alternatives considered**: SPA em React/Vite (rejeitado — complexidade de build
desnecessária); templates renderizados no servidor com EJS/Pug (viável, mas adiciona uma
dependência de templating sem vantagem clara sobre uma página estática + `fetch` para este
escopo).

## 6. Tratamento de erro no domínio

**Decision**: Use cases (`criar-tarefa.ts`, `listar-tarefas.ts`) retornam um tipo
`Result<T, ErroDominio>` (união discriminada, ex.:
`{ ok: true; value: T } | { ok: false; error: ErroDominio }`). A camada HTTP mapeia cada
`ErroDominio` para um status code apropriado (400 para falhas de validação de negócio).

**Rationale**: Implementação concreta do Princípio III (Erro como Valor) em TypeScript.
Falhas previsíveis (título vazio, duplicado, muito longo) nunca são lançadas como exceção;
exceções ficam restritas a falhas inesperadas de I/O no repositório de arquivo.

**Alternatives considered**: Lançar exceções customizadas capturadas no controller
(rejeitado — contraria explicitamente o Princípio III para falhas previsíveis).

## Status

Todas as incertezas técnicas foram resolvidas. Nenhum item NEEDS CLARIFICATION remanescente.
