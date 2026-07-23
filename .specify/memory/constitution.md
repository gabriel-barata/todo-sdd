<!--
Sync Impact Report
==================
Version change: (none) → 1.0.0
Ratification: initial adoption

Modified principles: N/A (initial ratification)
Added sections:
  - Core Principles (I–VI): Arquitetura em Camadas, Lógica de Negócio Isolada,
    Erro como Valor, Desenvolvimento Guiado por Testes, Simplicidade,
    Agnosticismo Tecnológico
  - Engineering Standards
  - Workflow
  - Governance
Removed sections: N/A (initial ratification)

Templates requiring updates:
  - .specify/templates/plan-template.md ⚠ pending manual review (align Constitution Check gate
    with the six principles above)
  - .specify/templates/spec-template.md ⚠ pending manual review (ensure no technology-specific
    language leaks into specs, consistent with Principle VI)
  - .specify/templates/tasks-template.md ⚠ pending manual review (ensure task categories reflect
    layered architecture, test-first flow, and error-as-value handling)
  - .claude/skills/ commands ✅ no agent-specific references found requiring change

Follow-up TODOs: none
-->

# To-Do Constitution

## Core Principles

### I. Arquitetura em Camadas

A aplicação MUST separar responsabilidades em camadas distintas, com a direção das
dependências apontando sempre para o domínio da aplicação — nunca o inverso. A camada de
domínio MUST NOT depender de camadas de interface ou de infraestrutura. A composição das
dependências (ligação entre camadas concretas) MUST ocorrer apenas na borda da aplicação,
nunca dentro da lógica de domínio.

Esta constitution define apenas princípios arquiteturais. Ela MUST NOT impor frameworks,
padrões específicos de gerenciamento de estado, mecanismos de injeção de dependência ou
qualquer outro detalhe de implementação — essas decisões pertencem ao Plan.

**Rationale**: Sem uma direção de dependência disciplinada, o domínio da aplicação acaba
acoplado a detalhes voláteis de UI ou infraestrutura, tornando mudanças caras e testes
frágeis. Fixar a direção das dependências protege o núcleo de negócio de instabilidades
externas.

### II. Lógica de Negócio Isolada

Toda regra de negócio MUST residir em uma camada própria, independente da interface do
usuário e da infraestrutura. A interface MUST se limitar a coletar entradas do usuário e
apresentar resultados. Nenhuma decisão de negócio (validação de regra, cálculo, transição de
estado de domínio) MUST existir na camada de UI.

**Rationale**: Regras de negócio espalhadas pela interface tornam-se difíceis de testar, de
reutilizar e de raciocinar sobre, além de se perderem silenciosamente em reescritas de UI.
Isolar a lógica de negócio garante que o comportamento do sistema permaneça estável e
verificável independentemente de como é exibido.

### III. Erro como Valor

Falhas previsíveis MUST ser representadas por resultados explícitos de sucesso ou erro,
nunca por exceções propagadas entre camadas. Exceções MUST permanecer restritas às
fronteiras com infraestrutura (por exemplo, falhas de I/O ou de recursos externos
inesperadas), e MUST NOT atravessar a camada de domínio como mecanismo de controle de fluxo.

**Rationale**: Exceções propagadas livremente tornam os caminhos de falha implícitos e
difíceis de auditar. Tratar erros previsíveis como valores explícitos força cada camada a
declarar como lida com falhas, tornando o comportamento do sistema previsível e testável.

### IV. Desenvolvimento Guiado por Testes

Todo comportamento novo MUST ser especificado por testes automatizados antes ou durante sua
implementação. O fluxo de desenvolvimento MUST incentivar pequenas iterações, validação
contínua e refatoração segura apoiada por uma suíte de testes confiável.

**Rationale**: Testes escritos após o fato tendem a validar a implementação existente em vez
de especificar o comportamento desejado, mascarando defeitos. Guiar o desenvolvimento por
testes garante que cada incremento seja verificável e que refatorações não introduzam
regressões silenciosas.

### V. Simplicidade

O projeto MUST permanecer deliberadamente simples. Por se tratar de um aplicativo pessoal de
uso único (single-user), qualquer funcionalidade não estritamente necessária ao escopo MUST
ser evitada (YAGNI). O código SHOULD priorizar legibilidade, baixo acoplamento e facilidade
de manutenção acima de generalidade ou otimização prematura.

**Rationale**: Complexidade acumulada para necessidades hipotéticas aumenta o custo de
manutenção sem entregar valor real a um único usuário. Manter o escopo enxuto preserva a
capacidade de evoluir o sistema rapidamente e com segurança.

### VI. Agnosticismo Tecnológico

Esta constitution MUST NOT impor linguagem, framework, biblioteca, banco de dados,
arquitetura de interface, padrão de gerenciamento de estado ou qualquer tecnologia
específica. Tais escolhas pertencem exclusivamente ao Plan e podem evoluir livremente desde
que respeitem os princípios arquiteturais definidos aqui.

**Rationale**: Fixar tecnologias na constitution tornaria o documento obsoleto a cada mudança
de stack e confundiria princípios duradouros com decisões táticas. Separar "como construir"
(Plan) de "quais valores de engenharia respeitar" (Constitution) mantém o documento estável
ao longo do tempo.

## Engineering Standards

Os seguintes princípios gerais de engenharia orientam todo o trabalho técnico do projeto e
sustentam os princípios centrais acima:

- **SOLID**: componentes MUST ter responsabilidade única, ser abertos para extensão e
  fechados para modificação indevida, respeitar substituição de tipos, expor interfaces
  coesas e depender de abstrações, não de detalhes concretos.
- **Clean Architecture**: a direção das dependências MUST apontar sempre para o domínio,
  conforme o Princípio I.
- **Test-Driven Development**: o comportamento MUST ser especificado por testes antes ou
  durante a implementação, conforme o Princípio IV.
- **Error as Value**: falhas previsíveis MUST ser modeladas como valores explícitos,
  conforme o Princípio III.
- **Separação de Responsabilidades**: cada camada e cada componente MUST ter um propósito
  único e claramente delimitado, evitando sobreposição de preocupações.

## Workflow

O fluxo de desenvolvimento esperado MUST seguir, em ordem:

1. **Constitution** — princípios permanentes de engenharia e arquitetura (este documento).
2. **Spec** — especificação funcional do que deve ser construído.
3. **Plan** — decisões técnicas e de implementação (tecnologias, arquitetura de interface,
   armazenamento, etc.).
4. **Tasks** — decomposição do plano em unidades de trabalho executáveis.
5. **Implementação** — construção do comportamento especificado.
6. **Testes** — validação automatizada do comportamento implementado.
7. **Revisão** — verificação de conformidade com a constitution antes da conclusão.

Cada etapa MUST se apoiar nos artefatos produzidos pela etapa anterior; nenhuma etapa deve
ser pulada para funcionalidades novas.

## Governance

Esta constitution prevalece sobre qualquer outra prática, convenção ou documento de
engenharia do projeto em caso de conflito.

- **Versionamento semântico**: a constitution MUST seguir versionamento MAJOR.MINOR.PATCH.
  MAJOR indica remoção ou redefinição incompatível de princípios; MINOR indica adição de
  novo princípio ou expansão material de orientação existente; PATCH indica esclarecimentos,
  correções de redação ou ajustes não semânticos.
- **Processo de emenda**: qualquer alteração a esta constitution MUST ser proposta
  explicitamente, revisada quanto ao seu impacto nos princípios e artefatos dependentes
  (Spec, Plan, Tasks templates), e registrada com a nova versão, data de emenda e um resumo
  do que mudou.
- **Compatibilidade entre versões**: uma emenda MUST identificar se é compatível com
  trabalho em andamento (specs, plans e tasks já aprovados). Mudanças incompatíveis (MAJOR)
  MUST incluir orientação sobre como reconciliar artefatos existentes com os novos
  princípios.
- **Revisão obrigatória**: sempre que uma alteração arquitetural permanente ocorrer no
  projeto — isto é, uma mudança que afete a direção das dependências, o isolamento da
  lógica de negócio, o tratamento de erros ou o fluxo de desenvolvimento — esta constitution
  MUST ser revisada e, se necessário, emendada antes que a mudança seja considerada concluída.
- Toda Spec, Plan e Tasks MUST ser verificada quanto à conformidade com os princípios desta
  constitution. Qualquer desvio MUST ser justificado explicitamente e, se recorrente, MUST
  motivar uma proposta de emenda em vez de exceções silenciosas repetidas.

**Version**: 1.0.0 | **Ratified**: 2026-07-23 | **Last Amended**: 2026-07-23
