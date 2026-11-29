# Bloco 68 — `frontend-botoes-e-iconografia` — design

- **Data:** 2026-11-28 · **Base:** `main@c5c76ade` · **Classificação:** projeto (architectural)
- **Origem:** pedido do João de 2026-11-28 (5 capturas: botão primário, rodapé de diálogo, ícones de
  ação e abas, recolher da sidebar, controles do login), com a investigação `/impeccable` da mesma
  sessão.
- **Referência visual aprovada:** `visual/comparacao-botoes.html`, nesta pasta. Abre direto no
  navegador (React e Phosphor 2.1.10 vêm de CDN). Mostra a direção A com o ícone de hoje e com o
  bold, nos dois temas, e "hoje na main" como régua. A página mede o contraste de cada papel. Os
  valores de cor desta spec são os dela.
- **Bloco irmão:** 69 `frontend-dialogos-padronizados`, que depende deste (§8).

## 1. Intenção

O Lotus é usado o dia inteiro por ~10 pessoas da Lotus. Hoje o botão primário é um bloco celeste com
moldura branca de 2px no escuro e um cartão branco com contorno celeste no claro. Ele destoa do
shell navy e da paleta calma do resto. Os ícones de ação são finos e cinza, alguns botões são só
texto sem ícone, as abas não dizem do que tratam e o menu usa uma folha de papel para "Comercial".

O João quer um botão que pertença ao sistema, moderno e sem o azul que destoa, e ícones que digam
visualmente o que cada coisa é e o que dá para clicar. Sucesso, para ele: bater o olho e saber o
que é clicável, qual é a ação principal e de que se trata cada aba, documento e módulo.

## 2. Objetivos, não-objetivos e anti-objetivos

**Objetivos**

1. Três papéis de botão com uma receita só: primário e secundário em gradiente vertical com traço de
   1px e brilho de 1px no topo; terciário em texto, com fundo só no hover.
2. Superfícies navy (topo, sidebar, cabeçalho e rodapé de diálogo) com a versão translúcida dos
   mesmos papéis, sem variante própria.
3. Peso do ícone com regra única: **clicável = bold, selecionado = fill, informativo = regular**.
4. Ação só-ícone maior (22px) e com cor de ação: quase branca no escuro, tinta da marca no claro.
5. Abas e sub-navegação com ícone; menu lateral e registro de ícones com um ícone por significado.
6. Tipo de arquivo na cor do tipo (PDF vermelho, planilha verde, Word azul), passando 3:1.
7. DESIGN.md e `.claude/rules/frontend-estilizacao.md` contando a regra nova, com mecanismo.

**Não-objetivos**

- Reestruturar diálogos (tamanho, ordem do rodapé, família, guarda de fechamento): é o bloco 69.
- Mudar o papel do Cancelar/Fechar dos rodapés: segue terciário (`text`) aqui e vira `secondary` no
  69 (D15).
- Ilustração, animação nova, ícone desenhado à mão ou biblioteca nova. Tudo sai do Phosphor 2.1.10,
  que já é a dependência.
- Mudar texto de produto além do rótulo novo que o bloco exige (§9).

**Anti-objetivos** (falha mesmo que funcione)

- O celeste vivo voltar a ser preenchimento de botão. Celeste fica no foco e no item selecionado.
- Dois pesos de ícone na mesma barra de ações, ou o peso escolhido no sítio que usa o componente.
- Um rótulo ou ícone abaixo do contraste exigido (4,5:1 para texto, 3:1 para ícone) em qualquer
  estado: repouso, hover, active e foco, nos dois temas.
- Botão só-ícone retangular.

## 3. Estado de hoje (o que o bloco toca)

- **Botão:** `frontend/src/shared/ui/AppButton/style.ts`. `primary` e `iconToggle` vestem
  `brandOutline` (cartão com contorno de 2px no claro, celeste cheio com moldura branca no escuro);
  `compact` é a mesma marca apertada (`px-3 py-2.5 text-sm`); `shell` é contorno de 2px em
  `--shell-ink`/50; `noSurface` zera fundo e padding. O secundário não existe como papel: são 22
  usos de `outlined` (com `severity="secondary"` no `ArchiveSwitch`). O terciário é `text` do Lara.
  109 `<AppButton` em tela.
- **Diálogo navy:** `frontend/src/shared/styles/brand-theme.css`, linhas ~395–440: cabeçalho e
  rodapé de `.lotus-dialog` pintam `--brand-navy` e repintam à mão os botões `text`, `link` e
  `outlined` dentro deles.
- **Geometria só-ícone:** o recolher (`app/layouts/Sidebar/Sidebar.tsx:54-64`) e o toggle de tema
  passam o ícone como filho. O Prime não aplica `p-button-icon-only`, e o botão sai retangular.
- **Ícone:** `shared/ui/AppIcon/AppIcon.tsx` aceita `weight: 'regular' | 'fill'` e tamanhos
  `sm 16 / md 20 / lg 28`. `primeIcon` (`renderIcon.tsx`) não repassa peso nem tamanho, então todo
  ícone de botão sai `md regular`. Só o `AppIcon` importa `@phosphor-icons/react`.
- **Cor da ação, três grafias:** `RowActions` usa `text plain` (cinza); `AppFileActions` (ver) e
  `AppDownloadButton` usam `text` (tinta); o `AppFileUpload` usa `p-button-text`. Cinco botões
  soltos fogem do conjunto: `QuoteRow.tsx:102,105` (sem dica), `ModuleCard.tsx:45-47` (excluir sem
  perigo), `ContactCard.tsx:52-59`, `RedatorCard.tsx:28-34` e `StudentCertificateCell.tsx:60-66`
  (sem dica).
- **Abas:** `AppTabView`/`AppTabPanel` e `AppSubNav` não aceitam ícone. São 14 abas: Comercial
  (`CommercialPage.tsx:38-75`), Administração (`AdministracionPage.tsx:38-64`), Pessoas
  (`PeoplePage.tsx:23-31`), Certificados (`CertificatesPage.tsx:21-32`) e detalhe da turma
  (`TurmaDetailPage.tsx:114-137`). Há ainda o `AppSubNav` da `ConfiguracionTab` de Certificados.
- **Menu lateral:** `shared/config/navigation.ts:19-27` (Comercial `file`, Operação `briefcase`,
  Pessoas `idCard`); `SidebarItem.tsx:60` desenha `md`, `fill` quando ativo.
- **Controles do topo e do login:** `AppearanceControls.tsx:19-48` (`surface` shell|page),
  `LanguageMenu.tsx:59-66` (`compact` na página, `shell` + `px-3 py-2.5 text-sm` no shell);
  `LoginPage.tsx:51` usa `surface="page"`.
- **Documentos:** `AppFileRow.tsx` já pinta o tipo (`red-500`, `green-500`, Word `indigo-500`,
  imagem `blue-500`) num chip tingido a 12%. **O `green-500` sobre o card claro mede 2,2:1**, abaixo
  dos 3:1 de ícone. O enviar já mora dentro do cartão do documento em todo lugar: `AppFileSlot`
  (vazio: "não carregado" + enviar só-ícone; com arquivo: substituir na linha), `DocumentTypeCard` e
  `EvaluacionesCard` (enviar no cabeçalho do cartão).
- **`ArchiveSwitch`:** selecionado `outlined severity="secondary"`, o outro `text plain` com
  `--text-color` forçado (o `--text-color-secondary` reprova 4,5:1 sobre o hover, medido ali).
  "Ativos" não tem ícone; "Arquivados" tem `archive`.

## 4. Abordagens

| | Abordagem | Troca | Status |
|---|---|---|---|
| 1 | **Papel com nome no `AppButton`, cor em variável do tema.** `variant="secondary"` nasce; os `outlined` migram. Gradiente, traço e brilho viram variáveis no `brand-theme.css` por tema; as superfícies navy redefinem as variáveis no próprio escopo, e o mesmo papel sai translúcido sozinho. O peso do ícone é decidido dentro dos componentes de `shared/ui`. | Diff maior (≈25 usos migrados, uma catraca nova), mas o papel tem nome e a regra do peso tem mecanismo. | **Escolhida pelo João** |
| 2 | Só no tema: repintar `.p-button-outlined` e `.p-button-text` no `brand-theme.css`, sem tocar nos usos. | Diff menor, mas o papel fica implícito numa prop do Prime; `outlined severity="danger"` e botões internos do Prime herdariam o gradiente; o bold precisaria dos componentes de qualquer jeito. | Recusada |
| 3 | Gradiente em classes Tailwind no `style.ts`, como o `brandOutline` de hoje. | Três cópias de cada cor (claro, escuro, navy) em string de classe, e o rodapé do diálogo seguiria com regra própria no tema: dois lugares para o mesmo botão. | Descartada |

## 5. Decisões

| # | Decisão | Quem |
|---|---|---|
| D1 | Primário = direção A: gradiente da tinta para um azul mais fundo, rótulo branco, igual nos dois temas. | João |
| D2 | Secundário com gradiente, na mesma receita do primário em tom neutro. | João |
| D3 | Clicável = bold; selecionado = fill; informativo = regular. Vale para botão com ou sem rótulo, ação de linha, ação de arquivo, aba, sub-navegação, item do menu lateral e item de menu suspenso. | João |
| D4 | Ação só-ícone a 22px, quase branca no escuro e na tinta da marca (`#186b94`) no claro; perigo segue vermelho. O celeste puro mede 2,77:1 no claro e fica fora. | João (cor) · Claude (tinta e medida) |
| D5 | Recolher da sidebar com `SidebarSimple`, só-ícone, fantasma sobre o navy. | João |
| D6 | Login com os mesmos controles do topo (idioma e tema), na família do secundário. | João |
| D7 | Abas com ícone em todos os módulos (mapa §6.5). | João |
| D8 | Menu lateral: Comercial `Briefcase`, Operação `UsersThree`, Pessoas `AddressBook`. | João |
| D9 | Ativos com `CheckCircle` (fill quando selecionado). | João |
| D10 | Tipo de arquivo na cor do tipo: PDF vermelho, planilha verde, Word azul (hoje índigo). | João |
| D11 | O enviar mora dentro do cartão do documento, em toda tela de documentos. | João |
| D12 | Abordagem 1 (§4). | João |
| D13 | Diálogos: uma família navy só, inclusive o `ConfirmDialog`. Executa no bloco 69; aqui só os papéis de botão que o rodapé herda. | João |
| D14 | Fichas 68 e 69 entram no backlog pela PR desta lane (desvio da invariante 10, como nos itens 42 e 67). | João |
| D15 | Cancelar/Fechar dos rodapés de diálogo (≈17 sítios, `CrudDialog` e `ConfirmDialog` inclusos) viram `secondary` no bloco 69, que já reescreve todo rodapé; aqui seguem `text`. O Fechar secundário da referência visual é o alvo do 69. | João |
| D16 | Botão que entrega um arquivo mostra o ícone do formato, não o do verbo (§6.7). | João |

## 6. Design

### 6.1 Papéis de botão

Os valores abaixo são o contrato. A forma de escrevê-los (hex, rampa `--primary-*`, `color-mix`) é
do executor, desde que o resultado medido seja o mesmo.

**Primário** (`variant="primary"`), igual nos dois temas:

| Estado | Fundo | Traço | Sombra |
|---|---|---|---|
| repouso | `linear-gradient(180deg, #1b78a6, #155d82)` | escuro `1px rgba(255,255,255,.10)` · claro `1px rgba(15,43,61,.35)` | `inset 0 1px 0 rgba(255,255,255,.18), 0 1px 2px rgba(0,0,0,.25)` |
| hover | `#1d7db0 → #186b94` | idem | idem |
| active | `#155d82 → #124f6e` | idem | idem |

Rótulo e ícone `#ffffff`. Pior ponta medida: 4,55:1 (branco sobre `#1d7db0`, hover). O `primary`
segue **sem declarar padding nem fonte** (`AppButton.test.tsx` continua guardando).

**Secundário** (`variant="secondary"`, novo):

| Tema | Repouso | Hover | Active | Traço | Rótulo | Sombra |
|---|---|---|---|---|---|---|
| claro | `#ffffff → #eef2f6` | `#ffffff → #e5ebf1` | `#eef2f6 → #e2e8f0` | `1px #b8c4d2` | `#1e293b` | `inset 0 1px 0 #fff, 0 1px 2px rgba(15,43,61,.08)` |
| escuro | `#334155 → #273548` | `#3b4a60 → #2d3c52` | `#273548 → #223044` | `1px rgba(255,255,255,.14)` | `rgba(255,255,255,.92)` | `inset 0 1px 0 rgba(255,255,255,.08), 0 1px 2px rgba(0,0,0,.25)` |

**Terciário** (`text`): fundo transparente, rótulo `--text-color`, hover `--surface-hover`.
*Call do Claude:* `--text-color` e não `--text-color-secondary`, que reprova 4,5:1 sobre o hover no
claro (4,34:1, medido no `ArchiveSwitch`).

**Escopo navy.** Topo (`AppHeader` do `Header.tsx`), sidebar e cabeçalho/rodapé de `.lotus-dialog`
redefinem as variáveis dos papéis, iguais nos dois temas:

- secundário: `rgba(255,255,255,.10) → .04`, hover `.16 → .08`, traço `1px rgba(255,255,255,.18)`,
  rótulo `#fff`, sombra `inset 0 1px 0 rgba(255,255,255,.08)`;
- terciário: transparente, rótulo e ícone `#fff`, hover `rgba(255,255,255,.10)`;
- primário: o mesmo de fora.

As regras feitas à mão de `.lotus-dialog .p-dialog-header/.p-dialog-footer` para `text`, `link` e
`outlined` saem: o rodapé passa a herdar pelo escopo. O foco segue o `--focus-stroke` de cada
superfície (celeste no navy), sem mudança.

**Variantes depois do bloco:**

| Variant | Papel |
|---|---|
| `primary` | ação primária |
| `secondary` | ação secundária; o selecionado de um alternador (`ArchiveSwitch`); idioma e tema no topo e no login |
| `compact` | a geometria apertada (`px-3 py-2.5 text-sm`) **com as cores do primário**: Aprobar na linha de cotação, salvar no editor de importação |
| `noSurface` | sem mudança |

`shell` e `iconToggle` saem: idioma e tema viram `secondary`, e o recolher vira `text` só-ícone, os
três dentro do escopo navy. O gatilho de idioma do login deixa o `compact` e vira `secondary`.
`outlined` deixa de valer como papel: os 22 usos migram para `secondary`, menos os dois que carregam
tom e ficam como estão: o remover redator (`RedatorDesignation.tsx:68`, perigo) e o Arquivar do
orçamento (`BudgetDetailPage.tsx:97-103`, aviso, decisão C-4 escrita ali). *Call do Claude* para o
aviso: o tom foi escolha deliberada, e o contornado com tom não é o papel secundário.

**Geometria só-ícone.** Todo botão só-ícone recebe o ícone pela prop `icon` (o Prime põe
`p-button-icon-only`, quadrado). O recolher e o toggle de tema migram.

### 6.2 Peso e tamanho do ícone

- `AppIcon` ganha `weight: 'bold'`. O default continua `regular`, que é o informativo.
- O peso é decidido no componente **dono do controle**, nunca no sítio que o usa. Em `shared/ui`:
  `AppButton` (via `primeIcon`), `RowActions` (botão e itens do menu colapsado), `AppFileActions`,
  `AppDownloadButton`, `AppFileUpload`, `AppTabView`/`AppTabPanel`, `AppSubNav` e os itens de
  `AppMenu` (menu do usuário, idioma). No shell (`app/`), os três componentes que montam o próprio
  controle: `SidebarItem` (já decide o `fill` hoje, `SidebarItem.tsx:60`), a seta do gatilho do
  `UserMenu` (`UserMenu.tsx:109`) e a seta da linha-link do `DashboardItemRow`
  (`DashboardItemRow.tsx:103`). As duas setas são parte de algo clicável e saem bold. *Call do
  Claude.*
- Em `features/**` nenhum `AppIcon` declara `weight` (zero sítios hoje; §6.9 mede).
- Selecionado = `fill`: item ativo do menu lateral (já é), aba ativa, opção marcada do
  `ArchiveSwitch`.
- Tamanho: só-ícone **22px** (passo novo na escala do `AppIcon`; o nome é do executor). Ícone ao
  lado de rótulo segue 20px (`md`). Aba e menu lateral 20px.
- Informativo continua regular: lupa da busca, chip de tipo de arquivo, estados vazios, toast,
  ícone dentro de campo.
- *Call do Claude:* os ícones internos do Prime trocados pelo `primeSlotIcon` (chevron e limpar do
  dropdown, olho da senha, calendário, paginador) ficam regular. São a moldura do campo, não ação, e
  o bold neles engrossaria todo formulário.

### 6.3 Cor da ação

Uma variável de tinta de ação por tema: escuro `rgba(255,255,255,.92)`, claro `#186b94`
(`--brand-ink`). Ela pinta todo botão só-ícone de superfície clara/escura de página (ações de linha,
ações de arquivo, enviar só-ícone, os cinco soltos de §3). Perigo segue `severity="danger"`. Os
cinco soltos entram no conjunto: dica com o próprio rótulo, e o excluir do `ModuleCard` ganha
perigo.

Isto revoga a regra "ação de linha `text plain` neutra" e restringe o "celeste raro" do DESIGN.md:
a tinta da marca passa a marcar o que é clicável; o celeste vivo segue só no foco e no selecionado.

### 6.4 Controles do topo, sidebar e login

- Idioma (`LanguageMenu`) e tema (`AppearanceControls`): `secondary`. No topo, o escopo navy dá a
  versão translúcida; no login, a superfície da página dá a normal. A prop `surface` some se o escopo
  bastar (do executor).
- Recolher: `text` só-ícone, `SidebarSimple` 22px bold, branco, hover `rgba(255,255,255,.10)`.

### 6.5 Abas e sub-navegação

`AppTabView`/`AppTabPanel` e `AppSubNav` aceitam `icon` (nome do registro). Inativa bold, ativa fill,
na cor que o tema já dá ao rótulo.

| Tela | Aba | Ícone (Phosphor) |
|---|---|---|
| Comercial | Orçamentos | `FileText` |
| | Clientes | `Buildings` |
| Administração | Usuários | `Users` |
| | Perfis e permissões | `ShieldCheck` |
| | Configuração | `SlidersHorizontal` |
| Pessoas | Redatores | `ChalkboardTeacher` |
| | Alunos | `Student` |
| Certificados | Emissão | `Stamp` |
| | Histórico | `ClockCounterClockwise` |
| Detalhe da turma | Configuração | `SlidersHorizontal` |
| | Alunos | `Student` |
| | Redator | `ChalkboardTeacher` |
| | Documentação | `Files` |
| | Conclusão | `FlagCheckered` |

O `AppSubNav` da `ConfiguracionTab` segue o mesmo critério (§9).

### 6.6 Menu lateral e semântica do registro

Menu: Comercial `Briefcase`, Operação `UsersThree`, Pessoas `AddressBook`. Painel, Cursos,
Certificados e Administração ficam. Meu perfil (`UserMenu.tsx:26`) fica.

**Critério: um ícone, um significado.** As colisões medidas e a resolução:

| Hoje | Onde colide | Resolução |
|---|---|---|
| `file` | Comercial, orçamento, cotação e arquivo genérico | orçamento/cotação `FileText`; criar orçamento `FilePlus`; arquivo genérico fica `File` |
| `users` / `user` | alunos, redatores e usuários internos | aluno `Student`; redator `ChalkboardTeacher`; usuário interno `Users` |
| `briefcase` / `calendar` | turma em telas diferentes | turma `UsersThree` |
| `userAdd` | Novo cliente (empresa) | criar pessoa `UserPlus`; criar o resto `Plus` |
| `edit` | Registrar resultado | `Exam` |
| `close` | remover aluno da turma | `UserMinus`; `X` fica só para fechar |
| `package` | baixar ZIP | `FileZip` |
| `filePdf` | três sentidos (tipo, gerar, ver) | `FilePdf` quer dizer "arquivo PDF": o chip de tipo e o botão que entrega um PDF (D16, §6.7). Ação sobre arquivo sem formato fixo usa o verbo (ver `Eye`, baixar `DownloadSimple`) |
| `shield`, `certificate` em estado vazio, fatura × recibo cruzados | estados vazios e financeiro | o executor resolve pelo mesmo critério (§9) |

Ativos com `CheckCircle` (D9) divide o glifo com "concluído" (`ConcludePanel`, listas de pendência
vazias, toast de sucesso). É status positivo nos dois casos; aceito pelo João.

### 6.7 Documentos

- **Cor do tipo por tema**, contra o chip tingido (claro 10%, escuro 16% sobre o card), ≥ 3:1:

  | Tipo | Claro | Escuro |
  |---|---|---|
  | PDF | `#dc2626` (red-600) | `#f87171` (red-400) |
  | Planilha | `#15803d` (green-700) | `#4ade80` (green-400) |
  | Word | `#2563eb` (blue-600) | `#60a5fa` (blue-400) |
  | Imagem | matiz próprio, fora do azul do Word | idem |

  Pior caso medido na referência: 4,13:1. *Call do Claude:* imagem em violeta (`#7c3aed` /
  `#a78bfa`); o executor mede.
- **Enviar dentro do cartão** (já é assim; o bloco preserva e veste):
  - `AppFileSlot` vazio: "não carregado" + **Subir arquivo** `secondary` com rótulo (hoje só-ícone).
  - `AppFileSlot` com arquivo: substituir só-ícone na linha, entre baixar e excluir.
  - Cartão de vários arquivos (`DocumentTypeCard`, `EvaluacionesCard`): Subir arquivo `secondary`
    com rótulo no cabeçalho do cartão. *Call do Claude.*
- **Botão que entrega um arquivo** (D16): o ícone é o do formato, porque é ele que separa "Manual
  PDF" de "Manual DOCX" de relance. Os sete sítios:

  | Sítio | Formato | Forma |
  |---|---|---|
  | `ManualButton.tsx:15` (Manual PDF) | PDF | com rótulo |
  | `ManualButton.tsx:22` (Manual DOCX) | Word | com rótulo |
  | `HistorialExportActions.tsx:27` (Exportar planilha) | planilha | com rótulo |
  | `HistorialExportActions.tsx:34` (Exportar ZIP, hoje `package`) | ZIP (`FileZip`) | com rótulo |
  | `ImportDialog.tsx:87` (modelo do importador) | planilha | com rótulo |
  | `StudentCertificateCell.tsx:61` (PDF do certificado) | PDF | só-ícone na linha |
  | `CourseRowActions.tsx:38` (prévia do certificado) | PDF | só-ícone na linha (`RowActions`) |

  - Com rótulo: o ícone sai na cor do tipo da tabela acima, a mesma dos cartões de documento, e o
    rótulo segue a cor do papel. O ZIP não tem cor de tipo e segue o rótulo.
  - Só-ícone na linha: o ícone fica na tinta de ação (§6.3). Na linha, vermelho já quer dizer
    perigo (`severity="danger"`), e um PDF vermelho ao lado de um remover vermelho se leria como
    destrutivo. *Call do Claude*, mostrada ao João junto com D16.
  - A cor sai de `shared/ui`, de uma fonte única de matiz por tipo (hoje o `fileIcon()` do
    `AppFileRow`), nunca de `style` no sítio. Como o `AppButton` reconhece o glifo de formato é do
    executor.
  - Contraste do ícone de tipo ≥ 3:1 também sobre o secundário, nos dois temas (estimado: pior caso
    `#f87171` sobre `#334155`, ≈ 3,7:1; o executor mede).

### 6.8 `ArchiveSwitch`

Selecionado `secondary` com o ícone em fill; o outro terciário com o ícone em bold. Ativos
`CheckCircle`, Arquivados `Archive`. O `NAO_SELECIONADO` some se o terciário já pintar
`--text-color`.

### 6.9 Mecanismos

- `AppButton.test.tsx`: o ícone sai bold; só-ícone tem `p-button-icon-only` e 22px; `primary` segue
  sem padding nem fonte; `secondary` existe.
- `AppIcon`: teste do peso `bold`.
- Catraca nova `BOTAO_ICONE_FILHO` em `frontend/eslint.config.js`: reprova `AppButton` cujo
  **único** filho é `AppIcon`, o só-ícone montado à mão. Nas quatro camadas de tela (`features/**` e
  `app/**`), como manda a rule. O gatilho composto do `UserMenu` (avatar, nome e seta) não é
  só-ícone e passa: o Prime só põe a classe `p-button-icon-right` quando há `label`
  (`primereact/button/button.cjs.js:145`), então a seta à direita de conteúdo-filho continua filho.
  *Call do Claude.*
- Catraca nova (nome do executor): `weight` em `AppIcon` reprova em `features/**`. Fica fora de
  `app/**` com razão escrita: ali moram os três componentes de shell que são donos do próprio
  controle (§6.2).
- `BOTAO_SEM_PAPEL` deixa de aceitar `outlined` sem `severity`.
- Teste de contraste dos papéis (rótulo ≥ 4,5:1 em repouso, hover e active; ícone de ação e de tipo
  ≥ 3:1), nos dois temas, onde o executor achar mais barato: teste sobre os valores, ou medição na
  passada visual registrada no bloco.

### 6.10 DESIGN.md e rule

- **DESIGN.md:** a seção de botão passa aos três papéis com gradiente e ao escopo navy; a regra do
  peso (D3); a tinta de ação (D4), restringindo o "celeste raro"; a cor de tipo de arquivo; o
  critério um ícone, um significado.
- **`frontend-estilizacao.md`:** a tabela de variantes de §6.1; terciário `text`; uma seção de
  ícone (peso, tamanho, cor de ação, decidido em `shared/ui`) com os mecanismos de §6.9.

## 7. Critério de aceite

1. `pnpm build`, `pnpm lint` e `pnpm test` verdes.
2. Passada visual nos dois temas, a 1440×900 e 390×844, com captura salva em `visual/`: Pessoas
   (Redatores), detalhe do redator (documentos), detalhe da turma (abas e documentação),
   Certificados (Emissão e Histórico), Comercial, Administração, login e um diálogo com rodapé.
3. Contraste medido e registrado: rótulos ≥ 4,5:1 em repouso, hover e active; ícone de ação e de
   tipo de arquivo ≥ 3:1; nos dois temas e no escopo navy.
4. Nenhum `AppButton` cujo único filho é `AppIcon`; nenhum `outlined` sem `severity`; todo
   só-ícone quadrado; nenhum `weight` de `AppIcon` em `features/**`.
5. Nenhum ícone clicável em regular, e nenhum informativo em bold, nas telas da passada.
6. As 14 abas com ícone; o menu lateral com D8; as colisões de §6.6 resolvidas.

## 8. Fora

- **Bloco 69 `frontend-dialogos-padronizados`** (depende do 68): visualizador único de
  certificado (`IssuedDialog` × `CertificateViewDialog`), família navy única com o `ConfirmDialog`
  (D13), tamanho por conteúdo, rodapé unificado (primário com ícone e carregando, diálogos sem
  rodapé, ordem do `ImportDialog`), guarda de fechamento durante envio, uma grafia de aviso e erro,
  `FormSection`, cabeçalho e gramática dos títulos nos três idiomas, e o Cancelar/Fechar dos
  rodapés passando a `secondary` (D15), com a linha "Secundária de diálogo (Cancelar/Cerrar) é
  `text`" da `frontend-estilizacao.md` reescrita lá. O 69 herda daqui os papéis de botão.
- Backend e dados: nada.

## 9. Deixado ao executor

- Nomes das variáveis de tema, o nome do passo de 22px e como o `AppButton` detecta o só-ícone.
- Se a prop `surface` dos controles do topo sobrevive.
- O ícone de cada item do `AppSubNav` da `ConfiguracionTab`, e as colisões que §6.6 deixa ao
  critério (`shield`, `certificate` em vazio, fatura × recibo).
- Os rótulos novos que o bloco exigir (Subir arquivo com rótulo, dicas dos cinco botões soltos), nos
  três idiomas com chaves idênticas.
- A divisão em tasks (até 10, contando a passada visual) e onde mora o teste de contraste.

## Verificação externa

Nenhuma. O bloco cobre frontend (wrappers de `shared/ui`, shell, telas que usam botão e ícone,
`brand-theme.css`, lint) e o DESIGN.md com a rule de estilização, tudo dentro do repositório e
entregue pelo deploy normal da `main`. `efeito_externo: nao`.
