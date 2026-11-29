---
paths:
  - "frontend/src/**"
---

# Frontend — estilização de componentes (ADR-16)

Tailwind é **layout**. Cor, superfície e geometria de controle vêm do tema PrimeReact via
`shared/ui`. Esta rule diz qual grafia sai para cada PAPEL — e nomeia o mecanismo que a
sustenta, porque regra sem catraca é recomendação solta.

## Botão — o variant nomeia papel, não aparência

Três papéis, com uma receita só cada (bloco 68). A cor mora em variáveis do
`frontend/src/shared/styles/brand-theme.css`, por tema; o `AppButton` pinta por classe de papel
(`lotus-btn-primary`, `lotus-btn-secondary`) e **nenhuma utility de cor** entra em
`src/shared/ui/AppButton/style.ts`.

| Papel | Grafia | O que é |
|---|---|---|
| Primário | `variant="primary"` | gradiente vertical azul (`#1b78a6 → #155d82`), rótulo branco, traço de 1px e brilho de 1px no topo; igual nos dois temas |
| Secundário | `variant="secondary"` | gradiente neutro com traço e brilho: claro `#ffffff → #eef2f6`, escuro `#334155 → #273548` |
| Terciário | `text` (sem `variant`) | sem fundo, rótulo `--text-color`, fundo só no hover (`--surface-hover`) |

| Variant | Papel | Geometria |
|---|---|---|
| `primary` | ação primária: abre módulo, salva diálogo, confirma emissão | herda o `.p-button` do tema |
| `secondary` | ação secundária; o selecionado de um alternador (`ArchiveSwitch`); idioma e tema, no topo e no login; o enviar com rótulo do cartão de documento | herda o `.p-button` do tema |
| `compact` | a geometria apertada com as **cores do primário**: Aprobar da linha de cotação, salvar do editor de importação | `px-3 py-2.5 text-sm` |
| `noSurface` | gatilho que embrulha um bloco (avatar + identidade no header) | fundo, padding e hover zerados |

`shell` e `iconToggle` **saíram** e não voltam (guarda: `src/shared/ui/AppButton/AppButton.test.tsx`).
Idioma e tema são `secondary`; o recolher da sidebar é `text` só-ícone.

- **Escopo navy:** o topo e a sidebar (classe `lotus-navy`) e o cabeçalho e rodapé do `.lotus-dialog`
  são navy nos dois temas e **redefinem as variáveis dos papéis**: o secundário sai translúcido
  (branco 10% → 4%), o terciário branco com hover a 10%, o primário é o de fora. O mesmo botão, sem
  variant própria: quem pousa no navy não escreve cor, herda. O escopo nunca é a raiz do
  `.lotus-dialog` nem o corpo dele, que pousam na superfície do tema.
- **Ação destrutiva não veste marca:** passa `severity`, e o preenchido de severidade é o sinal.
- **Navegação de volta é terciária:** botão `text`, nunca variant de marca. Ela ANTECEDE a ação
  primária da página; vestir a mesma marca diz que sair e agir pesam igual.
- `primary` e `secondary` **não declaram padding nem tamanho de fonte**. Declarar encolhe os 17 call
  sites de uma vez. Mecanismo: `src/shared/ui/AppButton/AppButton.test.tsx`.
- **Todo `AppButton` de tela declara papel** — `variant`, `text`, `link` ou `severity`. Sem papel ele
  cai no `.p-button` preenchido do Lara, que não é papel deste produto: foi assim que os seis
  diálogos de certificação, o alvo do `AppSelectableCard` e o `ArchiveSwitch` escaparam do item 18
  (triagem de 2026-08-29). O `ArchiveSwitch` hoje tem papel (`secondary` no selecionado, `text` no
  outro) e ícone. Mecanismo: `BOTAO_SEM_PAPEL` em `frontend/eslint.config.js`, nas duas camadas.
- **`outlined` só vale com tom (`severity`).** Sozinho não é papel: o secundário é `variant="secondary"`.
  O seletor aceita qualquer `severity`, então `severity="secondary"` também passa — e também não é
  tom; quem quer secundário usa o variant. Os três sítios que mantêm `outlined` com tom, por decisão:
  remover redator da turma (`RedatorDesignation.tsx`, `danger`); Arquivar do orçamento
  (`BudgetDetailPage.tsx`, `warning`, decisão C-4 escrita ali); e **Rechazar da `QuoteRow`**
  (`severity="danger" outlined`), que fica `outlined` por ruling do bloco 68 — tem tom, e a spec só
  migra o `outlined` sem tom. Sítio novo com `outlined` + tom pede a mesma justificativa escrita.
- **Saída de diálogo é `secondary`, sempre presente, desenhada pelo `AppDialog`** (Cancelar com
  primário, Cerrar sem). Nenhuma tela escreve o rodapé: ver a seção "Diálogo" abaixo.

## Diálogo

Todo diálogo de tela passa por `AppDialog` (ou pelos wrappers sobre ele: `CrudDialog`,
`ConfirmDialog`, `AppFilePreviewDialog`). Cabeçalho e rodapé são da família navy nos quatro tamanhos
(`lotus-dialog`, cravada pelo `appDialogPt`); o corpo pousa na superfície do tema.

**Tamanho por tipo de conteúdo.** `size` é obrigatório. Sem largura intrínseca: o conteúdo escolhe
a linha da tabela, não o contrário.

| Tamanho | Teto | Conteúdo |
|---|---|---|
| `xs` | 28rem | confirmação (`ConfirmDialog`) e os estados que a precedem no mesmo diálogo (ramos do Reemitir) |
| `sm` | 32rem | formulário curto de uma coluna ou resultado curto: matricular, resultado acadêmico, emissão em lote |
| `md` | 48rem | formulário com seções sem tabela; visualizador de registro; lista de escolha curta: usuário, perfil, orçamento, certificado, picker de redator |
| `lg` | 84rem, maximizável | formulário com tabela, abas, foto + várias seções ou planilha; documento: redator, aluno, cliente, curso, cotação, importação, pré-visualização de arquivo |

Mecanismo: `size` sem default no tipo (`AppDialog.test.tsx` fixa teto e maximizar por tamanho). Só o
`lg` maximiza. Diálogo novo escolhe a linha da tabela; se nenhuma serve, a tabela muda aqui, antes.

**Rodapé: o contrato é `actions`, e `footer` não existe.** Ordem fixa, da esquerda para a direita:
`hint` · `extra` · `exit` · `primary`.

- `exit` é sempre renderizada, `secondary`; rótulo default Cancelar quando há `primary`, Cerrar
  quando não há; `onClick` default é o `onHide`. Passar `exit` só troca rótulo ou ação.
- `primary` leva ícone (obrigatório) e, na confirmação, `severity` (`warning`/`danger`); o primário
  de formulário é sempre `primary`. `extra` é terciária (`text`) com ícone, à esquerda da saída
  (Voltar). `hint` é texto curto à esquerda de tudo (contagem do `ImportDialog`).
- **`busy` é a única forma de "carregando".** Requisição em voo desliga X e Esc, apaga saída e
  `extra` e põe o primário em `loading`. Todo diálogo com mutação passa `busy`; primário com
  `loading` próprio, sem `busy`, não existe. Única exceção: `primary.loading` define só o spinner
  (o primário continua apagado em `busy`); o `CrudDialog` o usa para travar a saída durante o
  upload de foto (`closeBlocked`) sem girar o Guardar.
- Mecanismos: `footer` e `content` (o modo headless do Prime, que descarta o rodapé) fora de
  `AppDialogProps` (rodapé à mão não compila, `pnpm build` reprova; os `@ts-expect-error` de
  `AppDialog.test.tsx` travam a volta dos campos); `AppDialog.test.tsx` (rodapé
  sempre presente, saída `secondary` com o default de rótulo, ordem, ícone no primário, `busy`
  travando X, Esc, saída e primário); `DIALOG_FRAME_PATTERN` em `frontend/eslint.config.js`:
  importar `AppDialog/DialogFrame` fora de `shared/ui/AppDialog/` reprova, em todos os blocos de
  `no-restricted-imports` (features, `app/` e as três fatias de `shared/`). `primereact/dialog` fora de `shared/ui` já reprovava pelo ban de
  PrimeReact (ADR-05).

**Erro, aviso e seção no corpo.** Uma grafia para cada.

| O quê | Componente |
|---|---|
| Erro de envio ou de gate (403, 422 sem campo, falha da mutação) | `FormErrorBanner` no topo do corpo |
| Erro de campo | `FormField` + `FormErrorSummary` |
| Aviso (efeito colateral, regra contornada, redator sem firma) | `FormWarningBanner` |
| Erro de carga (o diálogo não leu o que mostra) | `AppErrorState` |
| Seção dentro de diálogo | `FormSection` (`h3`), nunca cabeçalho à mão |

`<p>` solto em `dangerText` ou em âmbar dentro de diálogo não existe: vira banner ou erro de campo.
Mecanismo: `FormField.test.tsx` fixa a grafia dos dois banners; o banimento do `<p>` solto e a
seção à mão são **de revisão**, sem catraca (o recenseamento do bloco 69 achou todas as seções de
diálogo já em `FormSection`).

**Gramática dos títulos.** Chaves idênticas nos três idiomas.

| Tipo | Regra | Exemplo (es) |
|---|---|---|
| Criar | "Nuevo X" | Nuevo cliente |
| Editar ou ver um registro | o nome ou código do registro | Cotización {{code}} · Certificado {{code}} |
| Confirmar | pergunta com verbo no infinitivo, nomeando o registro quando houver | ¿Emitir el certificado? · ¿Revocar el certificado {{code}}? |
| Ação com formulário | verbo no infinitivo + objeto | Agregar alumno · Importar planilla · Reemitir certificado |
| Ver algo que não é um registro | substantivo | Resultado académico |

A frase que explica o efeito mora na mensagem do corpo, não no título. Mecanismo:
`frontend/src/shared/config/locales/locales.titles.test.ts` (títulos de diálogo nos três idiomas, com a
pergunta em toda confirmação).

## Ícone

Phosphor atrás de `shared/ui/AppIcon` (única porta; feature nunca importa `@phosphor-icons/react`).
O que esta seção decide é **peso, tamanho, tinta, cor de tipo e significado** — e QUEM decide cada um.

**Peso por papel: clicável é `bold`, selecionado é `fill`, informativo é `regular`.**

- Vale para botão com ou sem rótulo, ação de linha, ação de arquivo, aba, sub-navegação, item do
  menu lateral e item de menu suspenso. Informativo continua regular: lupa da busca, chip de tipo de
  arquivo, estado vazio, ícone da mensagem do toast, ícone dentro de campo. Selecionado: item ativo do menu, aba ativa,
  opção marcada do `ArchiveSwitch` (`iconWeight`).
- **O peso é decidido no componente DONO do controle, nunca no sítio que o usa.** Em `shared/ui`:
  `AppButton` (via `primeIcon`; `iconWeight` é `bold` por padrão e `fill` no selecionado),
  `AppMenu`, `RowActions`, `AppFileActions`, `AppDownloadButton`, `AppFileUpload`, `AppTabView`,
  `AppSubNav` e `ArchiveSwitch`. No shell, os três componentes que montam o próprio controle:
  `SidebarItem` (`fill` ativo, `bold` inativo), a seta do gatilho do `UserMenu` e a seta da
  linha-link do `DashboardItemRow` (ambas `bold`, por serem parte de algo clicável).
- **O default de ícone mora no wrapper dono do controle, em TODOS os ramos dele**: com e sem
  rótulo, carregando, desabilitado. O sítio só sobrescreve; nunca é ele quem garante que o ícone
  exista ou saia do registro. Wrapper que entrega ao Prime um slot `icon` vazio deixa o Prime
  desenhar o SVG interno dele, fora do Phosphor e do peso de ação. Padrão reincidente: o
  `AppFileUpload` levou o default ao wrapper no ramo só-ícone e o recriou ausente no ramo com
  rótulo (Q-1 do review do bloco 68: o "Elegir" do `ImportDialog` saía com o `+` do Prime). É a
  mesma forma que o `AppPassword` registra como causa de quatro achados: metade da regra no
  wrapper e metade no chamador. Mecanismo: teste do wrapper POR RAMO, que compara o `innerHTML`
  do svg com o do `AppIcon` de referência (`src/shared/ui/AppFileUpload/AppFileUpload.test.tsx`).
- Os ícones internos do Prime (`primeSlotIcon`) seguem o mesmo critério. **Clicáveis vão em `bold`**
  (4º argumento do `primeSlotIcon`): olho da senha, fechar e maximizar/restaurar do diálogo, setas de
  rolagem das abas, fechar do toast. **Isentos, em `regular`** (spec §6.2): chevron e limpar do
  dropdown, calendário e paginador — são a moldura do campo, não ação própria.
- Mecanismo: `PESO_DE_ICONE_NO_SITIO` em `frontend/eslint.config.js` reprova `weight` em `AppIcon` e
  `iconWeight` em `AppButton` nos três arrays de `src/features/**`. Fica **fora de `src/app/**`** por
  razão escrita: é lá que moram os três componentes de shell acima.

**Tamanho:** só-ícone **22px** (`size="action"`), ao lado de rótulo, aba e menu lateral **20px**
(`md`); `sm` 16 e `lg` 28 seguem. O SVG não responde a `font-size`: dimensione por `size`, nunca por
`text-*`. Só-ícone é o `AppButton` **sem `label` e sem filhos**, e o ícone entra pela **prop `icon`**
— é ela que passa pelo `primeIcon`, onde o `AppButton` decide peso e tamanho, e o Prime põe
`p-button-icon-only` (botão quadrado). Mecanismo: `BOTAO_ICONE_FILHO` em `frontend/eslint.config.js`
reprova `AppButton` cujos filhos-elemento diretos são só `AppIcon` (inclui `AppIcon` mais texto solto),
em `src/features/**` e `src/app/**`; o gatilho composto (avatar, nome e seta, o do `UserMenu`) tem
outro elemento filho e passa. É um seletor sintático, não uma garantia: `{cond && <AppIcon />}` e
fragmento escapam dele, e a prop `icon` segue sendo a única forma de ter o peso e os 22px.

**Tinta de ação:** todo só-ícone `text` sem severidade pinta em `--action-ink` — quase branca no
escuro (`rgba(255,255,255,.92)`), `--brand-ink` (`#186b94`) no claro. É o que marca "isto é
clicável"; o celeste vivo segue só no foco e no selecionado. Perigo segue `severity="danger"`; nas
superfícies navy o só-ícone é branco pelo mecanismo do terciário. A cor é uma regra no
`brand-theme.css`, nunca `style` ou `text-*` no sítio. O `RowActions` já não é neutro (`plain`).

**Cor do tipo de arquivo.** PDF vermelho, planilha verde, Word azul, imagem violeta, por tema
(`--file-pdf`, `--file-sheet`, `--file-doc`, `--file-image` no `brand-theme.css`, todas ≥ 3:1 contra o
chip tingido e contra as paradas do secundário). A fonte única do NOME é `FILE_TYPE_HUE` em `shared/ui/AppIcon/fileType.ts`, lida pelo
chip do `AppFileRow` e pelo `AppButton`; nenhum sítio escreve cor própria para "isto é um PDF".

- O botão que ENTREGA um arquivo mostra o ícone do formato, não o do verbo (D16): `filePdf`,
  `fileSheet`, `fileDoc`, `fileZip`. **Com rótulo, no `secondary`**, o ícone sai na cor do tipo e o
  rótulo segue o papel; o ZIP não tem cor de tipo e segue o rótulo. **No primário, no `compact` e em
  qualquer preenchido**, o ícone segue o rótulo: o matiz só é medido sobre o secundário, e sobre o
  azul do primário ele cai para ~1:1 e o ícone some (Q-2 do review do bloco 68). Quem decide é o
  `AppButton` (`fileHue` só com `variant="secondary"`), não o sítio. **Só-ícone na linha**, o ícone fica na tinta de
  ação: na linha, vermelho já quer dizer perigo, e um PDF vermelho ao lado de um remover vermelho se
  leria como destrutivo.
- O **enviar** mora dentro do cartão do documento (`AppFileSlot`, `DocumentTypeCard`,
  `EvaluacionesCard`) e o nome acessível do botão com rótulo **começa pelo texto visível**
  (WCAG 2.5.3): `common.uploadFileNamed`, "Subir archivo: {{tipo}}". Não escreva "Subir {{tipo}}"
  por tela. Guarda de paridade: `src/shared/config/locales/parity.test.ts`.

**Um ícone, um significado.** Nome do registro (`shared/ui/AppIcon/icons.ts`) que serve a dois
sentidos faz o leitor desaprender o glifo. O que cada nome quer dizer está no comentário de
`icons.ts`; os que já colidiram saem assim:

| Nome | Significado |
|---|---|
| `file` | arquivo genérico (`AppFileRow`) |
| `document` · `documentAdd` | orçamento ou cotação · criar um deles |
| `student` · `redator` · `users` · `user` | aluno · redator (e designá-lo) · usuário interno · meu perfil |
| `turma` · `briefcase` · `people` | turma · módulo Comercial · módulo Pessoas |
| `userAdd` · `userRemove` · `add` | criar pessoa · tirar pessoa da turma · criar o resto |
| `exam` | registrar resultado |
| `close` | **fechar, limpar ou descartar o que ainda não foi salvo** |
| `roles` · `sliders` · `settings` | papéis e permissões · ajustes · módulo Administração |
| `money` · `receipt` | fatura · comprobante |
| `archive` | arquivar, e a lista de arquivados vazia |
| `shield` | sem sítio (alerta vazio usa `checkCircle`) |

Dois ícones para um sentido não violam o critério (emitir certificado: aba `stamp`, botões
`certificate`); um ícone para dois sentidos sim. Mecanismo:
`frontend/src/shared/config/iconSemantics.test.ts` fecha, por nome, os arquivos onde ele pode
aparecer — sítio novo de um nome já fechado derruba o teste (ele itera só o `SIGNIFICADO`; nome novo
no registro, sem entrada ali, não é pego), e quem mexe amplia o significado de propósito ou escolhe
outro nome. Ícone novo entra em
`shared/ui/AppIcon/icons.ts`, com o significado escrito.

**Mecanismos desta seção:** `BOTAO_ICONE_FILHO` e `PESO_DE_ICONE_NO_SITIO` (`frontend/eslint.config.js`),
`frontend/tests/button-roles.test.ts` (lê o `brand-theme.css` e mede o contraste de cada papel em
repouso, hover e active, nos dois temas e no escopo navy), `src/shared/ui/AppButton/AppButton.test.tsx`
(peso, 22px, `p-button-icon-only`, cor de tipo), `src/shared/config/iconSemantics.test.ts`.

## Tipografia — a grafia mora em `shared/ui`, nunca no sítio

| Papel | Peça | Onde |
|---|---|---|
| Título de página (`h1`) | `pageTitleClass` | `PageHeader`, `DetailHeader`, as 5 telas de auth |
| Faixa que encabeça grupo | `<SectionLabel>` | `h2` na página, `h3` em card/diálogo |
| Rótulo de campo (`dt`) | `fieldLabelClass` | listas de definição |
| Número de estatística | `<StatValue>` | KPI (`size="page"`), cartão (`size="card"`) |
| Folio de certificado | `<CertificateFolio>` | diálogo de emissão |
| Rótulo de campo de formulário | `<FormField>` | todo formulário, inclusive login, recuperação e senha |
| Código de registro — `Scap 100`, `Scap 2 - R1`, `C-7` | `<RecordCode>` | coluna Código das tabelas, fila de cotizações da Operação, passo de curso da cotización |

- O `h1` tem **dono único** por tela: `PageHeader` no módulo, `DetailHeader` no detalhe. Tela sem
  nenhum dos dois titula o próprio estado, mesmo que escondido (`sr-only`).
- **Rótulo de seção e rótulo de campo são peças diferentes.** Um `<dt>` não encabeça grupo; promovê-lo
  a heading inventa hierarquia.
- Escrever a grafia literal no sítio é o defeito, não o atalho: era como o título de auth virou 5
  cópias. Mecanismo: `GRAFIA_LITERAL` em `frontend/eslint.config.js`, que mede a ASSINATURA da
  grafia em `className` — literal, template e chave de objeto `pt`. Ele reprova também a cópia que
  já DIVERGIU (o rótulo da Sidebar tinha perdido o `uppercase` no caminho), porque bastam duas
  classes adjacentes para nomear a voz.
  `src/shared/ui/typography.test.ts` **não é este mecanismo** e citá-lo aqui foi o furo (Q-3 do
  review de 2026-08-29): ele congela o VALOR das quatro constantes e é cego a quem as recopia —
  passava verde com 4 cópias vivas. `shared/ui` fica fora do lint de propósito: é onde a grafia é
  DEFINIDA.

## Dado técnico é mono

Folio, RUT, código, versão e contagem que alinha em coluna saem em `font-mono` **com**
`tabular-nums`. Sem o tabular o dígito muda de largura entre renders e o número dança na coluna.

| Papel | Constante (`shared/ui/typography.ts`) |
|---|---|
| Dado técnico — contagem, data, versão | `technicalDataClass` |
| Identificador — RUT, folio, código (token único, não quebra no hífen) | `identifierClass` |

`font-mono` literal no sítio é o defeito: a fase 2 do audit de 2026-08-28 mediu sete sítios com a
metade do par, e a fase 1 um RUT partido em "76.123.456-" / "0". Mecanismo: `MONO_LITERAL` em
`frontend/eslint.config.js`, nas duas camadas; `shared/ui` fica de fora porque é onde a grafia é
definida.

Prosa não é dado técnico: o travessão que marca ausência legítima fica em texto normal.

O código de REGISTRO não é identificador mono: `Scap 100`, `Scap 2 - R1` e `C-7` são o nome curto
do documento na conversa com a Lotus e saem no `<RecordCode>` — negrito, corpo da tabela, cor
primária, sem mono. Pedido do João no bloco 60 (2026-11-23), que juntou as quatro cópias literais
do Scap e tirou o curso e a fila da Operação do `identifierClass`. RUT e folio seguem mono.

**Faixa de seção e título de card são dois REGISTROS, não dois degraus de uma escala** (D-63,
2026-08-31). A faixa (`sectionLabelClass`, 12px) codifica profundidade por CAIXA e posição; o
título (`cardTitleClass`, 16px) por CORPO. Comparar os dois por tamanho e "monotonizar" apagaria o
registro eyebrow em toda tela que o usa. O próximo audit que estranhar os 12px contra os 16px lê
esta linha em vez de reabrir a ficha.

## Escala de raio

O degrau segue a ESCALA do bloco, não o aninhamento nem o nome do componente: o que tem padding de
superfície (`p-3`, `p-4`, `p-6`) é superfície mesmo dentro de um diálogo; o que tem padding de
controle (`px-3 py-2`) fica no degrau do controle, entre os quais ele pousa. O `AppSelectableCard`
se chama card e mede `px-3 py-2` — a medição manda, e ele é controle.

| Papel | Raio |
|---|---|
| Superfície — card, diálogo, bloco de destaque com padding de card | `rounded-surface` |
| Controle, item de navegação e faixa fina de aviso (`px-3 py-2`) | `rounded-control` |
| Cápsula — pill, tag, contador, barra de progresso | `rounded-full` |

Os dois primeiros são tokens do `@theme` em `frontend/src/index.css` (D-66, 2026-08-31), e não
utilities de fábrica do Tailwind. `--radius-surface` é fixo em `0.5rem`; **`--radius-control`
REFERENCIA `--border-radius`**, o token que o tema PrimeReact declara em `:root` — hoje 4px, posto
ali pela D7 do item 18. Mudar o raio da marca é uma linha em `scripts/generate-brand-theme.mjs`, e
as duas camadas seguem juntas.

Até 2026-08-31 esta tabela dizia `rounded-lg`/`rounded-md`, e o `rounded-md` (6px) contradizia o
tema (4px) em TODO controle do produto. Os 10 sítios da P-67 que escreviam `rounded` solto estavam
certos contra o tema e errados contra a rule; não havia sítio a consertar, havia régua a corrigir.
Os banners de erro do `FormField` seguem no degrau do controle — a divergência que o review de
2026-08-29 (Q-5) resolveu a favor do código continua resolvida a favor do código, agora com o
degrau nomeado. O bloco do folio no `CertificateDialog` é o contra-caso que fecha a régua: aninhado, com
`p-6`, e superfície.

`rounded` solto é raio sem degrau declarado. Mecanismo: `RAIO_LITERAL` em
`frontend/eslint.config.js`, nas quatro camadas de `features/` e `app/**`; `shared/ui` fica de fora
porque é onde a grafia é definida. `rounded-full` fica livre: cápsula não escolhe degrau.
Até 2026-09-02 havia uma quinta camada — a partição `files: CATRACA_COR`, os três arquivos que o
lint de cor ainda tolerava — e ela levava este array junto, porque `CourseStep.tsx` era um dos 15
sítios que esta decisão migrou. A lista chegou a zero e o bloco saiu; não procure por ele.

## Padding por papel

| Papel | Padding |
|---|---|
| Faixa de card (cabeçalho, rodapé) | `px-4 py-3` |
| Corpo de card | `p-4` |
| Página autenticada | `p-4 sm:p-6` |

## Cor

Cor vem de variável do tema, escrita por `style={{ color: 'var(--…)' }}`. Utility de paleta
Tailwind (`bg-slate-50`, `text-red-600`) é o defeito, nos dois temas.

Superfície escura FIXA do shell — sidebar navy, painel de marca do login — lê `--shell-ink` e
`--shell-ink-muted`, não a rampa de marca: tinta de marca ali está no papel de texto de apoio.
O wordmark segue com a marca — ele **é** a marca.

Mecanismo: `COR_HARDCODED` e `COR_LITERAL_EM_STYLE` em `frontend/eslint.config.js`, que medem
`className` e `style`, **sem exceção nenhuma**. A catraca `CATRACA_COR` — a lista de arquivos que
o lint de cor tolerava — **chegou a zero em 2026-09-02** (D-69, item 25), e com ela saíram o bloco
`files: CATRACA_COR` e o próprio array. Não reintroduza o par para calar um arquivo: quem precisa
de cor pede token ao tema.

## Nome acessível de controle sem label visível

`AppDropdown` dentro de `FormField` recebe o `inputId` por contexto — é a grafia certa. Fora dele
(filtro de tabela, controle em slot de ação), passa `inputId` ligado a uma label ou `aria-label`.
O `id` do Dropdown cai no nó raiz e não alcança o input focável.

Mecanismo: `DROPDOWN_SEM_NOME` em `frontend/eslint.config.js`.

## Catraca nova mede as DUAS camadas: `src/features/**` e `src/app/**`

Regra nova entra nos quatro arrays de `no-restricted-syntax` que casam código de tela — os três de
`src/features/**` e o de `src/app/**` — e a última não é opcional. `app/` é shell: Dashboard,
sidebar e layouts, onde a grafia de tela também mora.

Padrão reincidente, medido no review de 2026-08-29 (Q-2/Q-3): `DROPDOWN_SEM_NOME` nasceu medindo só
`features/`, e apagar o `aria-label` do `PeriodFilter` do Dashboard deixava o lint VERDE; as 4
cópias de grafia tipográfica estavam TODAS em `src/app/**`. É a mesma família do
`frontend-fsliced.md` — catraca que enumera em vez de medir nasce com a exceção embutida e ninguém
a vê, porque ela fica verde. Ficar de fora exige razão escrita no bloco (é o caso dos bans de
query: compor rota é o trabalho de `app/`).
