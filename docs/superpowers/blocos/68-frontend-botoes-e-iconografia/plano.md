# Bloco 68 — Botões e iconografia — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** três papéis de botão em gradiente com versão navy translúcida, peso de ícone por papel (clicável bold, selecionado fill, informativo regular), ação só-ícone de 22px na tinta de ação, abas e menu com ícone de um significado só, e documentos com a cor do tipo.

**Architecture:** abordagem 1 da spec. O papel tem nome no `AppButton` (`variant="secondary"` nasce, os `outlined` migram), a cor mora em variável do `brand-theme.css` por tema, e as superfícies navy redefinem as variáveis no próprio escopo. O peso do ícone é decidido no componente dono do controle (`shared/ui` e três componentes de shell), e duas catracas de lint guardam isso.

**Tech Stack:** React 19, TS, Vite, PrimeReact 10 via `shared/ui`, Tailwind 4 (layout), `@phosphor-icons/react` 2.1.10 atrás do `AppIcon`, Vitest + Testing Library, ESLint `no-restricted-syntax`.

**Spec:** `docs/superpowers/blocos/68-frontend-botoes-e-iconografia/spec.md` (aprovada em `8f58a33b`). Referência visual: `visual/comparacao-botoes.html` na mesma pasta; os valores de cor da spec são os dela.

**Depende:** nada além da `main@c5c76ade` (base da lane).

## Global Constraints

- Lei 6: só `src/shared/ui/**` importa `primereact`; só `src/shared/ui/AppIcon/**` importa `@phosphor-icons/react`.
- Valores de cor de §6.1, §6.3 e §6.7 da spec são contrato: o executor escolhe a grafia (hex, rampa, `color-mix`), o resultado medido é o mesmo.
- Contraste: rótulo ≥ 4,5:1 e ícone ≥ 3:1 em repouso, hover e active, nos dois temas e no escopo navy.
- `primary` segue sem declarar padding nem fonte (`AppButton.test.tsx` guarda).
- Cor só por variável de tema; nada de utility de paleta Tailwind (`COR_HARDCODED`/`COR_LITERAL_EM_STYLE` valem sem exceção).
- CSS de tema gerado (`src/shared/styles/themes/lara-*-lotus.css`) só muda por `pnpm brand-theme`; este bloco escreve no `src/shared/styles/brand-theme.css`.
- Catraca nova entra nos três arrays de `src/features/**` e no de `src/app/**` do `frontend/eslint.config.js`, salvo razão escrita (`.claude/rules/frontend-estilizacao.md`). Antes de declarar a população, medir com o seletor da própria regra.
- Chave nova de i18n nos três `src/shared/config/locales/{es-CL,pt-BR,en}.json`, idênticas (`parity.test.ts`); `es-CL` é a referência.
- `max-lines` 150 em `src/features/*/components/**`.
- Fora de escopo: Cancelar/Fechar dos rodapés seguem `text` (D15, bloco 69); diálogos não mudam de estrutura.
- Comandos de `frontend/`: `pnpm vitest run <caminho>` por task; ao fim de cada task `pnpm lint`, `pnpm test` e `pnpm build` com exit 0.
- Commit por task, mensagem `tipo(68): ...`. DESIGN.md e rule mudam na Task 8.

## Review Focus

1. Só-ícone em `loading` ou `disabled` continua quadrado (`p-button-icon-only`) e o spinner sai regular, sem pular de tamanho. Teste na Task 1.
2. O escopo navy não vaza para o corpo do diálogo: um `secondary` dentro do `.p-dialog-content` usa as cores da página. Teste na Task 2.
3. Foco de teclado visível sobre o gradiente nos dois temas e no navy: o `--focus-stroke` de cada superfície continua valendo. Teste na Task 2.
4. Menu colapsado do `RowActions` (390px): itens em bold, inclusive o desabilitado, e o gatilho `more` em bold e na tinta de ação. Teste na Task 1 (peso) e na Task 3 (tinta).
5. Ícone de tipo sobre o `secondary` escuro (`#f87171` sobre `#334155`) ≥ 3:1. Teste na Task 7.

---

## Fase 1 — Fundação

### Task 1: Peso, tamanho e registro de ícones; catracas de peso

**Files:**
- Modify:
  - `frontend/src/shared/ui/AppIcon/AppIcon.tsx`: `weight` aceita `'bold'`; passo novo `action` = 22px na escala `SIZES`.
  - `frontend/src/shared/ui/AppIcon/renderIcon.tsx`: `primeIcon` recebe peso e tamanho. `primeSlotIcon` não muda: os ícones internos do Prime seguem regular (spec §6.2, call do Claude).
  - `frontend/src/shared/ui/AppIcon/icons.ts`: todos os nomes novos do bloco (lista em Interfaces).
  - `frontend/src/shared/ui/AppButton/AppButton.tsx`: ícone em bold; só-ícone (sem `label` e sem `children`) a 22px; prop `iconWeight` para o selecionado de um alternador de `shared/ui` (o `ArchiveSwitch` da Task 4).
  - `frontend/src/shared/ui/AppMenu/AppMenu.tsx`: ícone dos itens em bold (menu do usuário, idioma, menu colapsado do `RowActions`).
  - `frontend/src/shared/ui/AppFileUpload/AppFileUpload.tsx`: ícone do escolher em bold, 22px quando só-ícone.
  - `frontend/src/app/layouts/Sidebar/SidebarItem.tsx:60`: inativo `bold`, ativo `fill`.
  - `frontend/src/app/layouts/Header/UserMenu.tsx:109` e `frontend/src/app/pages/Dashboard/DashboardItemRow.tsx:103`: seta em `bold`.
  - `frontend/src/app/layouts/Sidebar/Sidebar.tsx:54-64` (recolher) e `frontend/src/shared/ui/AppearanceControls/AppearanceControls.tsx:45` (tema): ícone pela prop `icon`, não como filho. O recolher passa a `sidebarToggle`. O `variant` deles muda na Task 2.
  - `frontend/eslint.config.js`: catracas `BOTAO_ICONE_FILHO` (quatro camadas de tela) e `PESO_DE_ICONE_NO_SITIO` (três camadas de `src/features/**`; fora de `app/**` com a razão da spec §6.9 escrita no comentário). A segunda reprova `weight` em `AppIcon` **e** `iconWeight` em `AppButton`.
- Test: `AppIcon.test.tsx`, `renderIcon.test.tsx`, `AppButton.test.tsx`, `AppMenu` (teste novo se não houver), `SidebarItem.test.tsx`

**Interfaces:**
- Produces:
  - `AppIconProps['weight']`: `'regular' | 'bold' | 'fill'`; `AppIconProps['size']`: `'sm' | 'md' | 'action' | 'lg'` (16, 20, 22, 28).
  - `primeIcon(icon: IconProp | undefined, className?: string, opts?: { weight?: AppIconProps['weight']; size?: AppIconProps['size'] })`.
  - `AppButtonProps.iconWeight?: 'bold' | 'fill'` (default `'bold'`), só para `shared/ui`; a catraca a reprova em `src/features/**`.
  - Nomes novos em `IconName`: `sidebarToggle: SidebarSimple`, `turma: UsersThree`, `people: AddressBook`, `document: FileText`, `documentAdd: FilePlus`, `student: Student`, `redator: ChalkboardTeacher`, `roles: ShieldCheck`, `sliders: SlidersHorizontal`, `stamp: Stamp`, `history: ClockCounterClockwise`, `files: Files`, `finish: FlagCheckered`, `exam: Exam`, `userRemove: UserMinus`, `fileZip: FileZip`. Os existentes ficam (`briefcase`, `building`, `users`, `userAdd`, `checkCircle`, `archive`, `file`).

- [ ] **Step 1: Testes que falham:**
  - `AppIcon`: `weight bold repassa ao Phosphor` (innerHTML de `bold` ≠ de `regular`, no molde do teste de `fill`); `size action mede 22px` (`width` = `'22'`).
  - `renderIcon`: `primeIcon repassa peso e tamanho` (`primeIcon('check', undefined, { weight: 'bold', size: 'action' })` renderiza svg de 22px igual ao `<AppIcon name="check" weight="bold" size="action" />`).
  - `AppButton`: `ícone de botão com rótulo sai bold e 20px`; `só-ícone sai bold, 22px e com p-button-icon-only`; `só-ícone em loading segue p-button-icon-only e o spinner sai regular` (Review Focus 1); `só-ícone disabled segue p-button-icon-only`.
  - `AppMenu`: `ícone de item sai bold, inclusive em item disabled` (Review Focus 4).
  - `SidebarItem`: `ícone inativo bold, ativo fill`.
- [ ] **Step 2:** rodar os cinco arquivos; esperado FAIL.
- [ ] **Step 3:** implementar. Comparar peso no teste por innerHTML contra um `AppIcon` de referência, como o teste de `fill` já faz.
- [ ] **Step 4:** catracas. `BOTAO_ICONE_FILHO` reprova `AppButton` cujo único filho elemento é `AppIcon`; `PESO_DE_ICONE_NO_SITIO` reprova o atributo `weight` em `AppIcon`. Prova de dente por stdin, sem tocar a árvore:
  `printf '%s' '<AppButton text><AppIcon name="moon" /></AppButton>' | pnpm exec eslint --stdin --stdin-filename src/app/x.tsx` → 1 erro `BOTAO_ICONE_FILHO`;
  o gatilho composto (`<AppButton variant="noSurface"><AppAvatar /><span /><AppIcon name="chevronDown" /></AppButton>`) → 0 erros;
  `<AppIcon name="check" weight="bold" />` com `--stdin-filename src/features/x/components/X.tsx` → 1 erro, e com `src/app/x.tsx` → 0;
  `<AppButton text icon="archive" iconWeight="fill" aria-label="x" />` em `src/features/x/components/X.tsx` → 1 erro.
  População medida com o seletor antes da migração: o recolher da sidebar é o único em camada de tela (o toggle de tema mora em `shared/ui`, fora das camadas, e migra mesmo assim).
- [ ] **Step 5:** `pnpm vitest run src/shared/ui/AppIcon src/shared/ui/AppButton src/shared/ui/AppMenu src/app/layouts/Sidebar`, depois `pnpm lint`, `pnpm test`, `pnpm build`: exit 0.
- [ ] **Step 6: Commit** `feat(68): peso de ícone por papel, só-ícone a 22px e registro novo`.

### Task 2: Papéis de botão no tema e escopo navy

**Files:**
- Modify:
  - `frontend/src/shared/styles/brand-theme.css`: variáveis dos papéis por tema (claro, escuro) com os valores de §6.1; regras do `primary`, do `secondary` e do terciário (`.p-button-text` sem severidade: rótulo `--text-color`, hover `--surface-hover`; `text severity="danger"` segue o perigo); escopo navy que redefine as variáveis (secundário translúcido, terciário branco com hover `rgba(255,255,255,.10)`, primário igual) em três superfícies: `.lotus-dialog .p-dialog-header`, `.lotus-dialog .p-dialog-footer` e a classe `lotus-navy`. As regras feitas à mão de `text`, `link` e `outlined` em `.lotus-dialog` (linhas ~418-445) saem; `link` no escopo navy segue branco pelo mesmo mecanismo do terciário.
  - `frontend/src/shared/ui/AppButton/style.ts`: `primary`, `secondary` (novo), `compact` (geometria apertada `px-3 py-2.5 text-sm` com as cores do primário) e `noSurface`. `brandOutline`, `shell` e `iconToggle` saem. As cores vêm do CSS (classe por papel), não de utility.
  - `frontend/src/app/layouts/Header/Header.tsx:25` (o `className` do `AppHeader`) e a raiz de `frontend/src/app/layouts/Sidebar/Sidebar.tsx`: recebem `lotus-navy`.
  - `frontend/src/shared/ui/AppearanceControls/AppearanceControls.tsx` e `frontend/src/shared/ui/LanguageMenu/LanguageMenu.tsx:59-66`: idioma e tema `secondary` no topo e no login (`LoginPage.tsx:51`). A prop `surface` sai se o escopo bastar (spec §9).
  - `frontend/src/app/layouts/Sidebar/Sidebar.tsx:54-64`: recolher `text`, só-ícone, branco no navy.
- Create: `frontend/tests/button-roles.test.ts`
- Test: `AppButton.test.tsx`, `LanguageMenu.test.tsx`, `AppearanceControls` (teste existente ou novo), `tests/button-roles.test.ts`

**Interfaces:**
- Consumes: Task 1 (`primeIcon` com peso; `sidebarToggle`).
- Produces: `AppButtonVariant` = `'primary' | 'secondary' | 'compact' | 'noSurface'`; `appButtonStyles.secondary` (a string de classe que a Task 7 aplica ao escolher do `AppFileUpload`); classe `lotus-navy` para superfície navy.

- [ ] **Step 1: Testes que falham:**
  - `AppButton.test.tsx`: `as chaves são primary, secondary, compact e noSurface, e shell e iconToggle não voltam`; `secondary não declara padding nem fonte`; mantêm-se `primary não declara padding nem tamanho de fonte` e `compact aperta padding e fonte, e só ele`. Saem os testes de `shell` e `iconToggle`.
  - `LanguageMenu`/`AppearanceControls`: `idioma e tema usam secondary no topo e no login`.
  - `tests/button-roles.test.ts` (lê o `brand-theme.css`, helper de contraste no molde de `tests/brand-ink.test.ts`):
    - `primário: branco sobre cada parada de repouso, hover e active ≥ 4,5` (pior ponta 4,55 sobre `#1d7db0`);
    - `secundário claro: #1e293b sobre as paradas ≥ 4,5`; `secundário escuro: rgba(255,255,255,.92) composto sobre as paradas ≥ 4,5`;
    - `navy: branco sobre o secundário translúcido composto em #0f2b3d, repouso e hover, ≥ 4,5`;
    - `terciário: --text-color sobre --surface-hover ≥ 4,5 nos dois temas` (valores dos `lara-*-lotus.css`);
    - `o escopo navy só redefine as variáveis em header, footer e lotus-navy, nunca na raiz .lotus-dialog nem no .p-dialog-content` (Review Focus 2);
    - `o foco do gradiente lê --focus-stroke, e o escopo navy o mantém celeste` (Review Focus 3);
    - `as regras à mão de text/link/outlined em .lotus-dialog não existem mais`.
- [ ] **Step 2:** rodar; esperado FAIL.
- [ ] **Step 3:** implementar o tema e o `style.ts`; migrar os três chamadores de `shell`/`iconToggle` e o gatilho de idioma do login.
- [ ] **Step 4:** `pnpm vitest run src/shared/ui tests/button-roles.test.ts`, depois `pnpm lint`, `pnpm test`, `pnpm build`: exit 0.
- [ ] **Step 5: Commit** `feat(68): papéis de botão em gradiente e escopo navy`.

### Task 3: Tinta de ação e os cinco botões soltos

**Files:**
- Modify:
  - `frontend/src/shared/styles/brand-theme.css`: `--action-ink` por tema (escuro `rgba(255,255,255,.92)`, claro `#186b94`). Uma regra pinta todo `.p-button-text.p-button-icon-only` sem severidade fora do escopo navy; perigo segue `severity="danger"`.
  - `frontend/src/shared/ui/RowActions/RowActions.tsx:44-55,111-120`: botão e gatilho `more` sem `plain` (a ação não é mais neutra).
  - `frontend/src/shared/ui/AppFileActions/AppFileActions.tsx`, `frontend/src/shared/ui/AppDownloadButton/AppDownloadButton.tsx`, `frontend/src/shared/ui/AppFileUpload/AppFileUpload.tsx`: só-ícone na tinta pela mesma regra (sem cor própria).
  - Os cinco soltos de §3 da spec: `QuoteRow.tsx:102,105` (dica com o próprio rótulo), `ModuleCard.tsx:45-47` (excluir com `severity="danger"`), `ContactCard.tsx:52-59`, `RedatorCard.tsx:28-34`, `StudentCertificateCell.tsx:60-66` (dica com o próprio rótulo). Todos com `tooltip` do rótulo e `DICA_ESQUERDA` quando à direita.
- Test: `RowActions.test.tsx`, `tests/button-roles.test.ts` (estende), testes dos componentes tocados que já existirem

**Interfaces:**
- Consumes: Task 2 (`lotus-navy`, escopo navy).
- Produces: `--action-ink` (a Task 7 usa no só-ícone de arquivo).

- [ ] **Step 1: Testes que falham:**
  - `RowActions`: `ação comum sem p-button-plain e com p-button-icon-only`; `gatilho more sem p-button-plain` (Review Focus 4); `ação destrutiva segue p-button-danger`.
  - `tests/button-roles.test.ts`: `--action-ink ≥ 3:1 sobre --surface-card e --surface-hover nos dois temas`; `a regra da tinta exclui severidade e o escopo navy`.
  - `ModuleCard`: `excluir módulo tem p-button-danger` (teste novo se não houver).
- [ ] **Step 2–4:** FAIL → implementar → `pnpm vitest run` dos tocados, `pnpm lint`, `pnpm test`, `pnpm build`: exit 0.
- [ ] **Step 5: Commit** `feat(68): tinta de ação no só-ícone e os cinco botões soltos`.

### Task 4: `outlined` vira `secondary`; `ArchiveSwitch`; `BOTAO_SEM_PAPEL`

**Files:**
- Modify:
  - Os `outlined` de tela, medidos por `grep -rn "outlined" src --include=*.tsx` (13 arquivos hoje): `EnrollmentSection`, `ManualButton`, `TurmaConfigCard`, `QuoteRow`, `BudgetDetailPage`, `ImportDialog`, `ProfileSummaryCard`, `HistorialExportActions`, `ForbiddenPage`, `NotFoundPage`, `AppErrorState`. Viram `variant="secondary"`. **Ficam** os dois com tom: `RedatorDesignation.tsx:68` (perigo) e `BudgetDetailPage.tsx:97-103` (aviso, C-4).
  - `frontend/src/shared/ui/ArchiveSwitch/ArchiveSwitch.tsx`: selecionado `secondary` com ícone `fill`; o outro terciário (`text`) com ícone bold; Ativos `checkCircle`, Arquivados `archive`; `NAO_SELECIONADO` sai se o terciário já pinta `--text-color` (Task 2).
  - `frontend/eslint.config.js`: `BOTAO_SEM_PAPEL` aceita `variant`, `text`, `link`, `severity`, e `outlined` só junto de `severity`; mensagem atualizada.
- Test: `ArchiveSwitch.test.tsx`, testes existentes dos arquivos migrados

**Interfaces:**
- Consumes: Task 1 (`AppButtonProps.iconWeight`: o selecionado passa `'fill'`), Task 2 (`secondary`, terciário).

- [ ] **Step 1: Testes que falham:**
  - `ArchiveSwitch`: `selecionado é secondary com ícone fill`; `o outro é text com ícone bold`; `Ativos mostra checkCircle`.
  - Prova de dente de `BOTAO_SEM_PAPEL` por stdin: `<AppButton outlined label="x" />` → 1 erro; `<AppButton outlined severity="danger" label="x" />` → 0.
- [ ] **Step 2–3:** FAIL → migrar. Contar antes com o seletor novo (`pnpm lint` reprova cada `outlined` sem tom) e conferir que bate com a lista acima.
- [ ] **Step 4:** `pnpm lint`, `pnpm test`, `pnpm build`: exit 0; `grep -rn "outlined" src --include=*.tsx | grep -v test` sobra só nos dois com tom.
- [ ] **Step 5: Commit** `refactor(68): secundário com nome e ArchiveSwitch com ícone`.

## Fase 2 — Abas, navegação e documentos

### Task 5: Abas e sub-navegação com ícone

**Files:**
- Modify:
  - `frontend/src/shared/ui/AppTabView/AppTabView.tsx`: `AppTabPanel` vira wrapper com `icon?: IconProp`; inativa bold, ativa fill, 20px, na cor que o tema dá ao rótulo. O `TabView` reconhece a aba por `__TYPE`/`displayName` `'TabPanel'` (`ObjectUtils.isValidChild`, `primereact/utils/utils.cjs.js:1772`): o wrapper preserva isso.
  - `frontend/src/shared/ui/AppSubNav/AppSubNav.tsx`: `AppSubNavItem.icon?: IconProp`, mesma regra de peso.
  - As 14 abas, com o mapa de §6.5: `CommercialPage.tsx:38-75` (`document`, `building`), `AdministracionPage.tsx:38-64` (`users`, `roles`, `sliders`), `PeoplePage.tsx:23-31` (`redator`, `student`), `CertificatesPage.tsx:21-32` (`stamp`, `history`), `TurmaDetailPage.tsx:114-137` (`sliders`, `student`, `redator`, `files`, `finish`).
  - `frontend/src/app/pages/Administracion/ConfiguracionTab.tsx`: ícone em cada item do `AppSubNav`, pelo critério de §6.6 (escolha do implementador, spec §9).
- Test: `AppTabView` (teste novo), `AppSubNav.test.tsx`

**Interfaces:**
- Consumes: Task 1 (nomes novos e `bold`).
- Produces: `AppTabPanel` com `icon?: IconProp`; `AppSubNavItem.icon?: IconProp`.

- [ ] **Step 1: Testes que falham:** `aba com icon renderiza o glifo antes do rótulo`; `aba ativa fill, inativa bold`; `TabView ainda reconhece o wrapper como aba` (troca de aba por clique funciona); `AppSubNav: item ativo fill, inativo bold`.
- [ ] **Step 2–4:** FAIL → implementar e mapear as 14 abas → `pnpm lint`, `pnpm test`, `pnpm build`: exit 0.
- [ ] **Step 5: Commit** `feat(68): abas e sub-navegação com ícone`.

### Task 6: Menu lateral e um ícone por significado

**Files:**
- Modify:
  - `frontend/src/shared/config/navigation.ts:21,22,25`: Comercial `briefcase`, Operação `turma`, Pessoas `people`.
  - Os sítios das colisões de §6.6, achados por grep dos nomes `file`, `users`, `user`, `briefcase`, `calendar`, `userAdd`, `edit` e `close` nas duas grafias (`icon="…"` e `icon: '…'`) sob `src/`:
    - orçamento/cotação `file` → `document`; criar orçamento → `documentAdd`; arquivo genérico fica `file`;
    - aluno → `student`; redator → `redator`; usuário interno fica `users`;
    - turma (`briefcase`/`calendar` onde significa turma) → `turma`; `calendar` fica só para data;
    - `userAdd` fica só para criar pessoa (redator, aluno, usuário, contato, matrícula); Novo cliente (empresa, `CommercialPage.tsx:70`) → `add`;
    - Registrar resultado (`edit`) → `exam`;
    - remover aluno da turma (`close`) → `userRemove`; `close` fica só para fechar;
    - `shield`, `certificate` em estado vazio e fatura × recibo: o implementador resolve pelo mesmo critério e lista no commit.
  - `package` e `filePdf` são da Task 7.
- Test: `navigation` (teste existente ou novo), testes existentes dos sítios

**Interfaces:**
- Consumes: Task 1 (nomes novos).

- [ ] **Step 1: Teste que falha:** `menu lateral: Comercial briefcase, Operação turma, Pessoas people`.
- [ ] **Step 2–3:** FAIL → trocar o menu e os sítios. Registrar no corpo do commit a tabela "nome → significado" resultante.
- [ ] **Step 4:** `pnpm lint`, `pnpm test`, `pnpm build`: exit 0; nenhum `IconName` com dois significados no grep final.
- [ ] **Step 5: Commit** `refactor(68): menu lateral e um ícone por significado`.

### Task 7: Documentos: cor do tipo, enviar no cartão e botão de formato

**Files:**
- Create: `frontend/src/shared/ui/AppIcon/fileType.ts`: `FILE_TYPE_HUE: Partial<Record<IconName, string>>` = `{ filePdf: 'var(--file-pdf)', fileSheet: 'var(--file-sheet)', fileDoc: 'var(--file-doc)', image: 'var(--file-image)' }`, fonte única do matiz.
- Modify:
  - `frontend/src/shared/styles/brand-theme.css`: `--file-pdf/-sheet/-doc/-image` por tema (claro `#dc2626`, `#15803d`, `#2563eb`, `#7c3aed`; escuro `#f87171`, `#4ade80`, `#60a5fa`, `#a78bfa`) e a mistura do chip (claro 10%, escuro 16% sobre `--surface-card`).
  - `frontend/src/shared/ui/AppFileRow/AppFileRow.tsx`: `fileIcon()` lê o `FILE_TYPE_HUE`; o chip usa a mistura por tema.
  - `frontend/src/shared/ui/AppFileUpload/AppFileUpload.tsx`: com `label`, o escolher veste `appButtonStyles.secondary`.
  - `frontend/src/shared/ui/AppFileSlot/AppFileSlot.tsx`: vazio → "não carregado" + Subir arquivo `secondary` com rótulo; com arquivo → substituir só-ícone na linha, entre baixar e excluir.
  - `frontend/src/features/operation/components/Document/DocumentTypeCard.tsx` e `EvaluacionesCard.tsx`: Subir arquivo `secondary` com rótulo no cabeçalho do cartão.
  - `frontend/src/shared/ui/AppButton/AppButton.tsx`: com `label`, ícone presente em `FILE_TYPE_HUE` sai na cor do tipo; só-ícone segue a tinta de ação.
  - Os sete botões de formato (D16, §6.7): `ManualButton.tsx:15,22`, `HistorialExportActions.tsx:27,34` (ZIP: `package` → `fileZip`, sem cor de tipo), `ImportDialog.tsx:87`, `StudentCertificateCell.tsx:61`, `CourseRowActions.tsx:38`. Os dois só-ícone ficam na tinta.
  - Locales: `common.uploadFile` — es-CL "Subir archivo", pt-BR "Subir arquivo", en "Upload file" (reusar se já existir chave com esse texto).
- Test: `AppFileRow.test.tsx`, `AppFileSlot` (teste existente ou novo), `AppButton.test.tsx`, `tests/button-roles.test.ts` (estende)

**Interfaces:**
- Consumes: Task 2 (`appButtonStyles.secondary`), Task 3 (`--action-ink`), Task 4 (os `outlined` destes arquivos já são `secondary`).
- Produces: `FILE_TYPE_HUE`.

- [ ] **Step 1: Testes que falham:**
  - `AppFileRow`: `PDF lê var(--file-pdf), Word var(--file-doc)` (o índigo sai).
  - `AppFileSlot`: `vazio mostra Subir arquivo com rótulo e classe do secundário`; `com arquivo, substituir é só-ícone`.
  - `AppButton`: `botão com rótulo e ícone filePdf pinta o ícone com var(--file-pdf)`; `só-ícone filePdf não pinta o tipo`.
  - `tests/button-roles.test.ts`: `matiz de tipo ≥ 3:1 sobre o chip, nos dois temas`; `matiz de tipo ≥ 3:1 sobre as paradas do secundário, nos dois temas` (Review Focus 5).
- [ ] **Step 2–4:** FAIL → implementar → `pnpm lint`, `pnpm test`, `pnpm build`: exit 0.
- [ ] **Step 5: Commit** `feat(68): documentos com a cor do tipo e o enviar vestido`.

## Fase 3 — Registro e prova

### Task 8: DESIGN.md e rule de estilização

**Files:**
- Modify:
  - `DESIGN.md` (raiz): seção de botão com os três papéis em gradiente e o escopo navy; a regra do peso (D3); a tinta de ação (D4), restringindo o "celeste raro" e revogando "ação de linha `text plain` neutra"; a cor de tipo de arquivo e o botão de formato (D10, D16); o critério um ícone, um significado.
  - `.claude/rules/frontend-estilizacao.md`: tabela de variantes de §6.1 da spec (`primary`, `secondary`, `compact`, `noSurface`); terciário `text`; `BOTAO_SEM_PAPEL` com `outlined` só com tom; seção nova "Ícone" (peso por papel, tamanhos 20/22, tinta de ação, cor de tipo, decidido no componente dono) com os mecanismos `BOTAO_ICONE_FILHO`, `PESO_DE_ICONE_NO_SITIO`, `tests/button-roles.test.ts`, `AppButton.test.tsx`. A linha "Secundária de diálogo (Cancelar/Cerrar) é `text`" fica (D15: muda no 69).
- Test: `frontend/tests/repo-docs-refs.test.ts` (todo path citado existe)

- [ ] **Step 1:** escrever as duas peças; todo mecanismo citado com o nome real.
- [ ] **Step 2:** `pnpm vitest run tests/repo-docs-refs.test.ts` e `pnpm test`: exit 0.
- [ ] **Step 3: Commit** `docs(68): DESIGN.md e rule com papéis de botão e regra de ícone`.

### Task 9: Passada visual, contraste registrado e fechamento

**Files:**
- Create:
  - `docs/superpowers/blocos/68-frontend-botoes-e-iconografia/visual/<tela>-<tema>-<largura>.png`, só as que provam veredito.
  - `docs/superpowers/blocos/68-frontend-botoes-e-iconografia/fechamento.md`: uma linha por critério de §7 da spec e por decisão D1–D16 com a prova (teste e nome, captura, ou "veredito do João"); a tabela de contraste medido (§7.3) nos dois temas e no navy.

**Interfaces:**
- Consumes: Tasks 1–8.

- [ ] **Step 1:** subir o stack da lane (`docker compose up -d`; offset +1: Vite 5174, HTTP 8081).
- [ ] **Step 2:** skill `lotus-ui-review` nas telas de §7.2: Pessoas (Redatores), detalhe do redator (documentos), detalhe da turma (abas e documentação), Certificados (Emissão e Histórico), Comercial, Administração, login e um diálogo com rodapé. 1440×900 e 390×844, claro e escuro. A varredura completa fica no scratchpad.
- [ ] **Step 3:** conferir §7.5 nessas telas: nenhum ícone clicável regular, nenhum informativo bold; abas a 390 sem transbordo de página; "Subir archivo" cabe no slot vazio a 390.
- [ ] **Step 4:** regressão vista vira correção na task dona, com commit próprio, antes de seguir.
- [ ] **Step 5:** escrever o `fechamento.md`; levar ao João, numa rodada só, o que nem teste nem captura fecha.
- [ ] **Step 6:** gate final `pnpm lint`, `pnpm test`, `pnpm build`: exit 0.
- [ ] **Step 7: Commit** `docs(68): passada visual e fechamento`.

## Grupos paralelos

| Grupo | Tasks | Files: disjuntos | Aresta Consumes/Produces |
|---|---|---|---|
| G1 | 5, 7 | sim. Task 5: `AppTabView`, `AppSubNav`, `CommercialPage`, `AdministracionPage`, `PeoplePage`, `CertificatesPage`, `TurmaDetailPage`, `ConfiguracionTab` e os testes deles. Task 7: `fileType.ts`, `brand-theme.css`, `AppFileRow`, `AppFileUpload`, `AppFileSlot`, `AppButton`, `DocumentTypeCard`, `EvaluacionesCard`, `ManualButton`, `HistorialExportActions`, `ImportDialog`, `StudentCertificateCell`, `CourseRowActions`, os três locales, `tests/button-roles.test.ts` e os testes deles. A 5 não toca locale nem o registro (os nomes vêm da Task 1) | nenhuma entre as duas; as duas consomem só Tasks 1–4, já mescladas na branch |

Ordem: 1 → 2 → 3 → 4 → G1 (5 ∥ 7) → 6 → 8 → 9. A 6 vem depois do G1 porque divide `CommercialPage` com a 5. Task fora de grupo executa e revisa uma a uma.

## Handoff de execução

- `executor: claude`. O bloco decide padrão em `shared/ui` e no tema, mexe na lei 6 e pede julgamento visual; não há paths fechados para o Codex.
- Sessão: `opus`, esforço `high`.
- Papéis (`.claude/papeis.md`):
  - `implementador-integracao` nas Tasks 1 a 7;
  - `implementador-mecanico` na Task 8;
  - a Task 9 é da sessão (navegador e conversa com o João);
  - `revisor-task` em toda task, `re-revisor` nas rodadas de correção, `corretor-tardio` nas rodadas 4–5 e `revisor-branch` ao fim.
