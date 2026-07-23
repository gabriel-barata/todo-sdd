# Feature Specification: Criar e Listar Tarefas

**Feature Branch**: `001-criar-listar-tarefas`

**Created**: 2026-07-23

**Status**: Draft

**Input**: User description: "Criar e listar tarefas em uma lista de afazeres pessoal. O usuário pode criar uma tarefa informando um título e uma descrição, e pode ver a lista de todas as tarefas já criadas. Na criação valem duas regras: o título é obrigatório (não pode ficar em branco) e o título não pode repetir o de uma tarefa que já existe. Ficam fora desta funcionalidade: concluir, editar, filtrar e excluir tarefas, além de categorias, prazos, prioridade, usuários ou login e sincronização."

## Clarifications

### Session 2026-07-23

- Q: Como o sistema deve comparar títulos para detectar duplicidade? → A: Ignorar maiúsculas/minúsculas e espaços nas extremidades (comparação normalizada).
- Q: Deve haver um limite máximo de caracteres para título e descrição? → A: Título até 100 caracteres, descrição até 500 caracteres.
- Q: Em que ordem as tarefas devem aparecer na lista? → A: Ordem de criação, mais antiga primeiro.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Criar uma nova tarefa (Priority: P1)

Como usuário da lista de afazeres pessoal, quero registrar uma nova tarefa informando um
título e, opcionalmente, uma descrição, para não esquecer algo que preciso fazer.

**Why this priority**: É a capacidade fundamental da funcionalidade — sem conseguir criar
tarefas, não há lista para visualizar. Sozinha, já entrega valor: o usuário consegue
capturar algo que precisa lembrar.

**Independent Test**: Pode ser testada isoladamente preenchendo o título (e opcionalmente a
descrição) e confirmando a criação; o teste passa se a tarefa passar a existir no sistema.

**Acceptance Scenarios**:

1. **Given** a lista de tarefas está vazia, **When** o usuário informa um título válido e
   confirma a criação, **Then** a tarefa é criada e passa a existir na lista.
2. **Given** o usuário está criando uma tarefa, **When** ele informa um título e também uma
   descrição, **Then** a tarefa é criada com ambos os valores associados a ela.
3. **Given** o usuário está criando uma tarefa, **When** ele informa um título e deixa a
   descrição em branco, **Then** a tarefa é criada normalmente, sem descrição.

---

### User Story 2 - Visualizar todas as tarefas criadas (Priority: P1)

Como usuário da lista de afazeres pessoal, quero ver a lista de todas as tarefas que já
criei, para saber o que ainda preciso fazer.

**Why this priority**: Tão essencial quanto criar tarefas — sem conseguir visualizá-las, a
criação não tem utilidade prática. Junto com a User Story 1, forma o MVP completo da
funcionalidade.

**Independent Test**: Pode ser testada isoladamente acessando a lista de tarefas e
verificando se todas as tarefas previamente criadas (título e descrição) são exibidas.

**Acceptance Scenarios**:

1. **Given** existem uma ou mais tarefas criadas, **When** o usuário acessa a lista de
   tarefas, **Then** todas as tarefas criadas são exibidas com seu título e descrição.
2. **Given** nenhuma tarefa foi criada ainda, **When** o usuário acessa a lista de tarefas,
   **Then** o sistema indica que não há tarefas cadastradas.

---

### User Story 3 - Impedir criação de tarefa com título inválido ou duplicado (Priority: P2)

Como usuário da lista de afazeres pessoal, quero ser impedido de criar uma tarefa sem
título ou com um título já usado por outra tarefa, para manter minha lista organizada e sem
ambiguidade sobre quais tarefas existem.

**Why this priority**: É uma regra de validação que protege a integridade dos dados
criados pelas User Stories 1 e 2. Depende da capacidade de criação já existir, por isso vem
depois, mas é essencial para a qualidade da funcionalidade.

**Independent Test**: Pode ser testada isoladamente tentando criar uma tarefa com título em
branco e, em seguida, tentando criar uma tarefa com um título já existente; o teste passa se
ambas as tentativas forem recusadas com uma mensagem explicando o motivo.

**Acceptance Scenarios**:

1. **Given** o usuário está criando uma tarefa, **When** ele tenta confirmar a criação sem
   informar um título (campo vazio ou somente espaços), **Then** o sistema recusa a criação
   e informa que o título é obrigatório.
2. **Given** já existe uma tarefa com o título "Comprar pão", **When** o usuário tenta criar
   uma nova tarefa com o mesmo título "Comprar pão", **Then** o sistema recusa a criação e
   informa que já existe uma tarefa com esse título.
3. **Given** o usuário teve uma tentativa de criação recusada, **When** ele corrige o título
   (preenchendo-o ou tornando-o único) e confirma novamente, **Then** a tarefa é criada com
   sucesso.

---

### Edge Cases

- O que acontece quando o título contém apenas espaços em branco? É tratado como título em
  branco e a criação é recusada (ver FR-002).
- O que acontece quando o título de uma nova tarefa é igual ao de uma existente, mas com
  diferenças de maiúsculas/minúsculas ou espaços nas extremidades (ex.: "Comprar pão" vs.
  "  comprar pão  ")? É tratado como duplicado e a criação é recusada (ver FR-003).
- O que acontece quando o usuário tenta criar uma tarefa apenas com título, sem descrição?
  A tarefa é criada normalmente, com a descrição vazia (ver FR-001, User Story 1).
- O que acontece quando não existe nenhuma tarefa cadastrada e o usuário acessa a lista?
  O sistema exibe uma indicação clara de que a lista está vazia (ver User Story 2, cenário 2).
- O que acontece quando o título excede 100 caracteres ou a descrição excede 500
  caracteres? A criação é recusada e o sistema informa o limite excedido (ver FR-008).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: O sistema MUST permitir que o usuário crie uma nova tarefa informando um
  título e, opcionalmente, uma descrição.
- **FR-002**: O sistema MUST exigir que o título da tarefa seja preenchido, recusando a
  criação e informando o motivo quando o título estiver vazio ou contiver apenas espaços em
  branco.
- **FR-003**: O sistema MUST impedir a criação de uma tarefa cujo título coincida com o de
  uma tarefa já existente, recusando a criação e informando o motivo. A comparação de
  títulos MUST ignorar diferenças de maiúsculas/minúsculas e espaços nas extremidades do
  texto.
- **FR-004**: O sistema MUST exibir ao usuário a lista de todas as tarefas já criadas,
  mostrando o título e a descrição de cada uma, ordenadas por ordem de criação, da mais
  antiga para a mais recente.
- **FR-005**: O sistema MUST indicar claramente ao usuário quando a lista de tarefas
  estiver vazia (nenhuma tarefa criada até o momento).
- **FR-006**: O sistema MUST manter as tarefas criadas disponíveis para consulta em
  acessos futuros (persistência entre sessões de uso).
- **FR-007**: O sistema MUST NOT oferecer, nesta funcionalidade, ações de concluir, editar,
  filtrar ou excluir tarefas, nem atributos de categoria, prazo, prioridade, usuário/login ou
  sincronização.
- **FR-008**: O sistema MUST limitar o título a no máximo 100 caracteres e a descrição a no
  máximo 500 caracteres, recusando a criação e informando o motivo quando algum desses
  limites for excedido.

### Key Entities

- **Tarefa**: Representa um item de afazer pessoal. Possui um título (obrigatório, único
  dentre as tarefas existentes considerando comparação sem distinção de
  maiúsculas/minúsculas e sem espaços nas extremidades, limitado a 100 caracteres) e uma
  descrição (opcional, texto livre, limitado a 500 caracteres). Não possui estado de
  conclusão, categoria, prazo, prioridade ou dono, pois esses atributos estão fora do escopo
  desta funcionalidade.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Um usuário consegue criar uma nova tarefa válida em menos de 15 segundos a
  partir do momento em que decide registrá-la.
- **SC-002**: 100% das tentativas de criação com título em branco são recusadas pelo
  sistema, sem exceção.
- **SC-003**: 100% das tentativas de criação com título duplicado (considerando variações de
  maiúsculas/minúsculas e espaços) são recusadas pelo sistema, sem exceção.
- **SC-004**: Um usuário consegue visualizar todas as tarefas já criadas em uma única lista,
  sem precisar de nenhuma ação adicional além de acessar a tela da lista.
- **SC-005**: Após criar uma tarefa com sucesso, ela aparece na lista de tarefas em até 1
  segundo, sem necessidade de o usuário atualizar a página ou tela manualmente.

## Assumptions

- A descrição da tarefa é opcional; apenas o título é obrigatório, conforme explicitado pelo
  usuário.
- Trata-se de uma aplicação de uso pessoal e single-user; não há conceito de múltiplos
  usuários, contas ou autenticação, conforme escopo explicitamente excluído pelo usuário.
- As tarefas criadas persistem entre sessões de uso (o usuário não perde as tarefas ao
  fechar e reabrir a aplicação), pois esse é o comportamento esperado de uma lista de
  afazeres pessoal.
