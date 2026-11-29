# Bloco 69 — `frontend-dialogos-padronizados` — design

- **Data:** 2026-11-28 · **Base:** `main@d484f6a6` · **Classificação:** projeto (architectural)
- **Origem:** ficha 69 do `backlog.md`, nascida na spec do 68 (§8, D13, D15), mais o UI-07 da
  passada visual do 68 (`68-.../fechamento.md`) e a dívida M2 da revisão do 68 (`68-.../rulings.md`).
- **Herdado do 68:** os papéis de botão (`primary`, `secondary`, `text`) e o escopo navy que os
  repinta no cabeçalho e no rodapé de `.lotus-dialog` (`brand-theme.css`). Este bloco não muda
  receita de botão.

## 1. Intenção

O Lotus tem 27 diálogos de tela. Saem em duas famílias (a moldura navy do `AppDialog` e a
confirmação clara do `ConfirmDialog`), com sete rodapés montados à mão, Cancelar/Fechar em `text`,
primário às vezes sem ícone e sem carregando, quatro diálogos sem rodapé, trava de fechamento em
uns e não em outros, cinco grafias de erro e aviso e títulos em gramáticas diferentes. O João quer
que todo diálogo pareça o mesmo sistema do 68: bater o olho e saber onde está a saída, qual é a
ação principal e o que o diálogo vai fazer.

Sucesso: abrir qualquer diálogo, nos dois temas, e ver a mesma moldura navy, o mesmo rodapé (saída
`secondary` à esquerda, primário com ícone à direita), um tamanho que corresponde ao que ele
mostra e um título que diz o que acontece.

## 2. Objetivos, não-objetivos e anti-objetivos

**Objetivos**

1. Uma família só: todo diálogo é `AppDialog`, com cabeçalho e rodapé navy, inclusive a
   confirmação (D1, D2).
2. Rodapé declarado por props, nunca por nó livre: saída sempre presente em `secondary`, primário
   com ícone obrigatório e carregando, trava de fechamento por uma prop (D6, D7).
3. Tamanho por tipo de conteúdo, com regra escrita e os desvios corrigidos (D3).
4. Um visualizador de certificado só, para Emissão e Histórico (D4).
5. Uma grafia de erro e uma de aviso dentro do diálogo; seção sempre por `FormSection`.
6. Títulos com uma gramática só nos três idiomas (D5).
7. O formulário do redator sem transbordo horizontal a 390 (UI-07).
8. `.claude/rules/frontend-estilizacao.md` e `DESIGN.md` contando o diálogo com mecanismo.

**Não-objetivos**

- Receita de botão, peso de ícone, cor de ação: são do 68 e ficam como estão.
- Fluxos e regras de negócio dos diálogos (o que cada mutação faz, quais campos existem), exceto
  a espera da designação de redator (D14).
- Backend e dados.
- Animação de abertura, diálogo arrastável, diálogo aninhado novo.
- As dívidas M4 (catraca `BOTAO_ICONE_FILHO` que escapa por condicional) e M7 (receita do enviar
  repetida): não são de diálogo.

**Anti-objetivos** (falha mesmo que funcione)

- Um diálogo de tela que monte o próprio rodapé, ou que saia sem rodapé.
- A severidade da confirmação sumir: o perigo tem de aparecer antes de ler o texto.
- Um diálogo que deixe fechar (X, Esc, saída ou primário) com a mutação em voo.
- A largura do diálogo pular enquanto ele está aberto.
- Rótulo ou ícone abaixo do contraste exigido (4,5:1 texto, 3:1 ícone) em qualquer superfície nova
  — o ícone de severidade sobre o navy incluso.

## 3. Estado de hoje (o que o bloco toca)

- **Wrappers** (`frontend/src/shared/ui/`):
  - `AppDialog/AppDialog.tsx` + `style.ts`: tamanhos `sm` 32rem, `md` 48rem, `lg` até 84rem
    (maximizável); crava `lotus-dialog` no root. `AppDialogProps` aceita `footer` livre.
  - `AppDialog/DialogFrame.tsx`: foco de volta ao disparador, nomes acessíveis de fechar e
    maximizar, ícones bold do cabeçalho. Interno, fora do barrel.
  - `CrudDialog/CrudDialog.tsx`: rodapé próprio (Cerrar/Cancelar `text` → Editar/Guardar
    `primary`), `closeBlocked` que trava X, Esc e Cancelar, `guard` de rascunho, foco no
    envio reprovado e na abertura, Enter envia. Cabeçalho `flex items-center gap-4 pr-6` sem
    `flex-wrap`, `min-w-0` nem `truncate`.
  - `ConfirmDialog/ConfirmDialog.tsx` + `style.ts`: monta `DialogFrame` direto, 28rem, **sem**
    `lotus-dialog` (decisão J3/J4 do bloco 43, revertida pela D13 do 68); severidade por faixa de
    4px no topo e ícone redondo no cabeçalho; `pending` trava X, Esc e Cancelar.
  - `ArchiveConfirmDialog` e `DiscardChangesDialog`: cópias prontas sobre o `ConfirmDialog`.
  - `AppFilePreviewDialog`: `AppDialog lg`, sem rodapé, usado em 8 telas.
  - `FormSection`, `FormErrorBanner`, `FormErrorSummary` (`FormField/FormField.tsx`),
    `AppErrorState`.
- **Pintura navy:** `frontend/src/shared/styles/brand-theme.css`, `.lotus-dialog .p-dialog-header`
  e `.p-dialog-footer` (≈ linhas 465–520) e o escopo navy dos papéis (≈ 596–680). A dívida M2 do
  68: duas grafias do branco no navy nesse arquivo.
- **Inventário dos 27 diálogos** (levantado em 2026-11-28; o plano recontará):
  - `CrudDialog` (7): `RedatorDialog` lg, `StudentDialog` lg, `ClientDialog` lg, `CourseDialog` lg,
    `StaffUserDialog` md, `RoleDialog` md, `BudgetDialog` md.
  - `AppDialog` com rodapé à mão (7 arquivos): `EnrollStudentForm` sm, `RegisterResultDialog` sm,
    `ImportDialog` lg, `QuoteWizard` lg, `IssuedDialog` md, `CertificateViewDialog` lg,
    `BatchIssueDialog` sm, `ReissueDialog` sm (3 ramos).
  - `AppDialog` sem rodapé: picker do `RedatorDesignation` lg, passo de envio do `ImportDialog`,
    carregando e erro do `ReissueDialog`, `AppFilePreviewDialog` (8 telas).
  - `ConfirmDialog` direto (8): `RedatorDesignation` (inelegível), `MoveConfirmDialog`,
    `RemoveEnrollmentDialog`, `ConcludePanel`, `BudgetOverlays` (aprovar/recusar/excluir),
    `ConfirmIssueDialog`, `RevokeDialog`, `ExportConfirmDialog`; mais `ArchiveConfirmDialog` em 6
    telas e `DiscardChangesDialog` em todo `CrudDialog` com `guard`, no `QuoteWizard` e no
    `TurmaConfigCard`.
- **Desvios medidos:**
  - primário sem ícone: `EnrollStudentForm`, `RegisterResultDialog`, `ImportDialog` (Confirmar);
  - primário sem carregando: `EnrollStudentForm`, `RegisterResultDialog`;
  - mutação que não trava o fechamento: `RoleDialog`, `CourseDialog`, `BudgetDialog`,
    `QuoteWizard`, `EnrollStudentForm`, `MoveConfirmDialog` (sem `pending`);
    `RegisterResultDialog` e `BatchIssueDialog` travam o X mas não o Esc;
  - erro do picker de redator renderizado fora do diálogo (`RedatorDesignation.tsx:87`);
  - erro e aviso no corpo em cinco grafias: `FormErrorBanner`, `<p>` em `dangerText`, `<p>` âmbar
    em `warningSurface`, `AppCard tone="warning"` (`RedatorFirmaWarning`), `AppTag` de aviso;
  - `ImportDialog`, passo resultado: "Corregir filas rechazadas" (`secondary`) → "Cerrar" (`text`).
- **Visualizadores de certificado:** `Emission/IssuedDialog.tsx` (md; cartão com folio grande,
  aluno, curso, "emitido por… em…") e `Historial/CertificateViewDialog.tsx` (lg; código e aluno,
  RUT, curso, vigência, estado em tag, revogação). Props e rodapé idênticos
  (`certificateId, certificate, loading, error, onRetry?, onHide`; `useCertificatePdfOpener`).
  Diferença deliberada de erro: o do Histórico mostra o `detail` cru (D8 do bloco que o criou,
  comentário em `CertificateViewDialog.tsx:55-62`).
- **UI-07:** o diálogo de edição do redator transborda na horizontal a 390. Suspeito principal: o
  cabeçalho do `CrudDialog` (nome livre + tag de idoneidade + maximizar + fechar, sem quebra). Os
  grids do formulário já viram uma coluna abaixo de `sm`.

## 4. Abordagens

| | Abordagem | Troca | Status |
|---|---|---|---|
| 1 | **Rodapé declarado por props no `AppDialog`.** `footer` sai do tipo; o diálogo recebe `actions` (saída, primário, ação extra, dica) e `busy`. `ConfirmDialog` e `CrudDialog` passam a montar o `AppDialog` com essas props. | Os 7 rodapés à mão migram; `QuoteWizard` e `ImportDialog` têm de caber nos encaixes. Em troca, rodapé à mão não compila. | **Escolhida pelo João** |
| 2 | Componente `DialogFooter` usado dentro do `footer` de hoje. | Menos mudança de API, mas a regra depende de cada tela lembrar; precisaria de catraca de lint vigiando o `footer`. | Recusada |
| 3 | Só no tema: repintar o `text` dos rodapés navy como secundário. | Diff mínimo; não resolve ordem, ícone, carregando, trava nem diálogo sem rodapé. | Descartada |

## 5. Decisões

| # | Decisão | Quem |
|---|---|---|
| D1 | Uma família navy só, inclusive o `ConfirmDialog` (D13 do 68). | João |
| D2 | Confirmação no navy: a severidade é o ícone redondo colorido no cabeçalho navy; a faixa de 4px sai. O primário de `warning` e `danger` segue preenchido na cor da severidade. | João |
| D3 | Tamanho por regra escrita de tipo de conteúdo (§6.3), sem largura intrínseca; desvios corrigidos. | João |
| D4 | Um visualizador de certificado: cartão do folio em cima, campos embaixo (estado, vigência, revogação sempre), `md`, para Emissão e Histórico. | João |
| D5 | Gramática dos títulos de §6.6, com pergunta em toda confirmação. | João |
| D6 | Todo diálogo tem rodapé, no mínimo a saída `secondary` (Cancelar com primário, Cerrar sem). | João |
| D7 | Abordagem 1 (§4). | João |
| D8 | `ImportDialog`, passo resultado: Cerrar `secondary` à esquerda → "Corregir filas rechazadas" primário à direita, quando houver erro. | João (proposta do Claude) |
| D9 | Escala ganha o degrau `xs` 28rem, que é o da confirmação. | Claude |
| D10 | A ação extra do rodapé (Voltar, e o que mais vier) é terciária (`text`) com ícone, à esquerda da saída; assim ela não se confunde com a saída `secondary`. | Claude |
| D11 | `busy` trava as quatro saídas juntas: X, Esc, saída e primário (este em carregando). | Claude |
| D12 | Uma grafia de erro e uma de aviso no corpo (§6.5). | Claude |
| D13 | M2 do 68 (duas grafias do branco no navy) entra: a mesma regra navy é reescrita aqui. | Claude |
| D14 | Picker de redator e confirmação de inelegível esperam a resposta da designação: `busy` até o `onSuccess`, erro dentro do diálogo; erros de designar e remover separados (§6.5). Única mudança de fluxo do bloco. | João |

## 6. Design

### 6.1 A API do `AppDialog`

`AppDialogProps` deixa de aceitar `footer` (sai do tipo, como `maximizable` já saiu). Entram:

```ts
type DialogAction = {
  label: string
  icon: IconProp          // obrigatório no primário
  onClick?: () => void
  href?: string           // com `download`, renderiza como link (pré-visualização, §6.2)
  download?: string | boolean
  disabled?: boolean
  type?: 'button' | 'submit'
  form?: string
}

type AppDialogActions = {
  /** Saída. Sempre renderizada, `secondary`. Rótulo default: Cancelar quando há
   *  `primary`, Cerrar quando não há. `onClick` default: `onHide`. */
  exit?: { label?: string; onClick?: () => void }
  primary?: DialogAction & { severity?: 'warning' | 'danger' }
  /** Ação terciária (`text`) com ícone, à esquerda da saída (D10). */
  extra?: DialogAction
  /** Texto curto à esquerda de tudo (`mr-auto`), ex.: contagem do `ImportDialog`. */
  hint?: ReactNode
}

// AppDialogProps ganha: actions?: AppDialogActions; busy?: boolean
```

- Ordem fixa, esquerda para a direita: `hint` · `extra` · `exit` · `primary`.
- `busy` (D11): `closable` e `closeOnEscape` desligados, saída e `extra` desabilitados, primário
  em `loading`. O primário com `loading` próprio sem `busy` não existe: carregando é sempre `busy`.
- Sem `actions`, o rodapé ainda sai com Cerrar (D6).
- `primary.severity` só existe para a confirmação; o primário de formulário é sempre `primary`.
- Os nomes acima são contrato de forma, não de grafia: o executor pode renomear desde que a ordem,
  os defaults e a trava sejam estes.

### 6.2 Os wrappers sobre a API

- **`ConfirmDialog`** passa a montar `AppDialog size="xs"` (D9), ganha a moldura navy e perde a
  faixa. O ícone redondo de severidade fica no cabeçalho, sobre o navy; o fundo e a tinta do chip
  são medidos ali (ícone ≥ 3:1 sobre o chip, chip distinguível do navy). `pending` vira `busy`.
  `confirmDisabledReason`, `cancelLabel`, `confirmIcon` e `error` sobrevivem.
- **`CrudDialog`** passa o rodapé por `actions`: em `view`, saída Cerrar + primário Editar (se
  houver `onEdit`); em `edit`/`create`, saída Cancelar + primário Guardar `type="submit"`.
  `closeBlocked` e `pending` viram `busy`. O `key` por modo do rodapé, o foco no envio reprovado, o
  foco na abertura e o Enter envia sobrevivem (é comportamento provado, com testes). A saída passa
  por `guard.confirmDiscard`.
- **Cabeçalho do `CrudDialog`** (UI-07): título com `min-w-0` e `truncate` (nome completo no
  `title` do elemento), `headerExtra` com `shrink-0`, e quebra para a linha de baixo quando não
  couber. A causa é confirmada a 390 antes de corrigir; se for outra, corrige-se a outra.
- `ArchiveConfirmDialog`, `DiscardChangesDialog` e `AppFilePreviewDialog` herdam sem mudança de
  API própria. A pré-visualização ganha rodapé com Cerrar e "Descargar" primário **sempre** (todo
  `PreviewableFile` tem `download_url`); o `AppDownloadButton` que hoje aparece no corpo quando o
  formato não tem preview sai, e o corpo fica só com o aviso de "sem pré-visualização". Para isso o
  `DialogAction` ganha `href` + `download` (renderiza o botão como link, como o `AppDownloadButton`
  faz hoje). *Call do Claude:* o baixar no mesmo canto em toda pré-visualização, com ou sem preview.
- **`ReissueDialog`:** os ramos carregando, erro e bloqueado passam a `xs`, a mesma largura do
  `ConfirmIssueDialog` que vem depois, para a moldura não pular (anti-objetivo). O
  `ConfirmIssueDialog` aceita o título do chamador, e a reemissão passa "¿Reemitir el
  certificado?". *Call do Claude.*

### 6.3 Tamanho por tipo de conteúdo (D3)

| Tamanho | Teto | Conteúdo |
|---|---|---|
| `xs` | 28rem | confirmação (`ConfirmDialog`) e os estados que a precedem no mesmo diálogo (ramos do Reemitir) |
| `sm` | 32rem | formulário curto de uma coluna, ou um resultado curto: matricular, resultado acadêmico, emissão em lote |
| `md` | 48rem | formulário com seções sem tabela; visualizador de registro; lista de escolha curta: usuário, perfil, orçamento, certificado, picker de redator |
| `lg` | 84rem, maximizável | formulário com tabela, abas, foto + várias seções ou planilha; documento: redator, aluno, cliente, curso, cotação, importação, pré-visualização de arquivo |

Correções conhecidas: o visualizador de certificado do Histórico sai de `lg` para `md` (D4), e o
picker de redator sai de `lg` para `md`. O executor confere cada diálogo contra a tabela e
corrige o que destoar, registrando no plano.

### 6.4 Visualizador único de certificado (D4)

- Um componente em `features/certification/components/` (nome do executor) substitui
  `IssuedDialog` e `CertificateViewDialog`, com as mesmas props.
- Corpo: o cartão do `IssuedDialog` (folio grande pelo `CertificateFolio`, aluno, curso, "emitido
  por… em…") em cima; embaixo, os campos só-leitura do `CertificateViewDialog` (RUT, curso,
  vigência, estado em tag e, quando revogado, data e motivo). Campo que repete o cartão (aluno,
  curso) sai dos campos.
- Título fixo "Certificado {{code}}" (§6.6), o mesmo nos dois caminhos e para o revogado; sem prop
  de título nova. Somem `certificate.issuedTitle` e `certificate.viewTitle`. *Call do Claude:*
  "Certificado emitido" mentiria sobre um revogado aberto pelo Histórico.
- `md`. Rodapé: Cerrar + "Descargar PDF" primário com ícone de download e `busy` pelo
  `pdf.pending`.
- Erro de carga: mantém a diferença deliberada do Histórico (o `detail` cru) se o comentário de
  `CertificateViewDialog.tsx:55-62` ainda valer para os dois caminhos; senão, o executor decide e
  registra.
- Emissão (`EmissionPanel`) e Histórico (`HistorialDialogs`, inclusive o "após reemitir") abrem o
  mesmo componente.

### 6.5 Erro, aviso e seção (D12)

- **Erro de envio ou de gate** (403, 422 sem campo, falha da mutação): `FormErrorBanner` no topo
  do corpo. **Erro de campo:** o `FormField` + `FormErrorSummary`, como hoje.
- **Aviso** (efeito colateral, regra contornada, redator sem firma): um componente só de banner
  com tom de aviso, irmão do `FormErrorBanner` (o executor decide se é uma prop de tom no
  `FormErrorBanner` ou um componente novo em `shared/ui`). Migram o `<p>` âmbar do
  `RegisterResultDialog`, o `RedatorFirmaWarning` e o aviso do ramo bloqueado do `ReissueDialog`.
- **Erro de carga** (o diálogo não conseguiu ler o que mostra): `AppErrorState`, como hoje.
- `<p>` solto em `dangerText` dentro de diálogo deixa de existir: vira banner ou erro de campo.
- **Picker de redator (D14):** o diálogo deixa de fechar na escolha. Fica aberto com `busy` até a
  designação voltar, fecha no `onSuccess` e mostra o erro dentro, no fracasso. A confirmação de
  inelegível faz o mesmo (hoje zera a confirmação antes da resposta). O erro de designar e o de
  remover deixam de dividir o `picker.error`: o de designar mora no diálogo e o de remover fica na
  tela, perto do Remover. A mudança alcança `useRedatorPicker` (hook da feature), não só o
  diálogo.
- **Seção** dentro de diálogo é sempre `FormSection`. O plano recenseia cabeçalho de seção feito à
  mão em diálogo e migra.

### 6.6 Gramática dos títulos (D5)

| Tipo | Regra | Exemplo (es) |
|---|---|---|
| Criar | "Nuevo X" | Nuevo cliente |
| Editar ou ver um registro | o nome ou código do registro | Cotización {{code}} (hoje "Editar cotización") · Certificado {{code}} (o visualizador único, §6.4) |
| Confirmar | pergunta com verbo no infinitivo, nomeando o registro quando houver | ¿Emitir el certificado? · ¿Concluir la turma {{name}}? · ¿Revocar el certificado {{code}}? · ¿Mover al alumno de cliente? · ¿Designar instructor no idóneo? · ¿Descargar ZIP de PDF? · ¿Exportar planilla? |
| Ação com formulário | verbo no infinitivo + objeto | Agregar alumno · Importar planilla · Reemitir certificado |
| Ver algo que não é um registro | substantivo | Resultado académico · Resultado de la emisión en lote |

- A frase que hoje mora no título de confirmação (ex.: "El alumno pertenece a otro cliente") desce
  para a mensagem do corpo.
- Os três idiomas seguem o mesmo padrão, com chaves idênticas. Vocabulário: en "Assign redator"
  vira "Assign instructor".
- Os títulos de confirmação que já são pergunta (`¿Quitar matrícula?`, `¿Archivar «X»?`,
  aprovar/recusar/excluir cotação, descartar) ficam.

### 6.7 Pintura navy (D13)

- O cabeçalho e o rodapé navy passam a valer para o `xs` sem regra nova: a classe `lotus-dialog`
  vem do `appDialogPt`.
- As duas grafias do branco no navy (M2) viram uma.
- O chip de severidade sobre o navy usa os tons do `severityTone` se passarem 3:1; senão, o
  executor ajusta e registra a medida.

### 6.8 Mecanismos

- `footer` fora de `AppDialogProps`: rodapé à mão não compila.
- `AppDialog.test.tsx`: rodapé sempre presente; saída `secondary` com default Cancelar/Cerrar;
  ordem `hint · extra · exit · primary`; primário com ícone; `busy` trava X, Esc, saída e primário.
- `ConfirmDialog.test.tsx`: `lotus-dialog` no root, tamanho `xs`, sem faixa, ícone de severidade
  no cabeçalho.
- Catraca: nenhum import de `primereact/dialog` fora de `shared/ui` (conferir se a regra do ADR-05
  já cobre; se cobrir, só registrar). Nenhum `DialogFrame` fora de `shared/ui/AppDialog` e
  `shared/ui/ConfirmDialog` — depois do bloco, só o `AppDialog` o monta.
- Contraste do chip de severidade sobre o navy medido e registrado.

### 6.9 Rule e DESIGN.md

- **`frontend-estilizacao.md`:** a linha "Secundária de diálogo (Cancelar/Cerrar) é `text`" é
  reescrita: saída `secondary`. Uma seção de diálogo com a tabela de tamanhos (§6.3), o contrato do
  rodapé (§6.1), o `busy`, a grafia de erro e aviso (§6.5) e a gramática dos títulos (§6.6), cada
  uma com o mecanismo que a guarda.
- **`DESIGN.md`:** a seção de diálogo passa a uma família navy, com a severidade da confirmação
  no ícone do cabeçalho.

## 7. Critério de aceite

1. `pnpm build`, `pnpm lint` e `pnpm test` verdes.
2. Nenhum diálogo de tela com rodapé à mão (o tipo recusa) e nenhum sem rodapé.
3. Todo diálogo com mutação passa `busy`, e com ele X, Esc, saída e primário travam.
4. Passada visual nos dois temas, a 1440×900 e 390×844, com captura salva em `visual/`: um
   `CrudDialog` em `view` e em `edit` (o redator, inclusive a 390 sem transbordo horizontal), as
   três severidades de confirmação, o `ImportDialog` nos três passos, o `QuoteWizard` nos dois
   passos, o visualizador de certificado pela Emissão e pelo Histórico, um `sm` (matricular) e a
   pré-visualização de arquivo.
5. Contraste medido e registrado: o chip de severidade sobre o navy (ícone ≥ 3:1) e qualquer cor
   nova.
6. Títulos de §6.6 nos três idiomas, com chaves idênticas.
7. A rule descreve o rodapé com mecanismo, e a linha do `text` saiu.

## 8. Fora

- M4 e M7 do 68 (lint de botão e receita do enviar): seguem dívida, não são de diálogo.
- Diálogos dentro de componentes do PrimeReact que não passam por `shared/ui` (ex.: painéis de
  `AppDropdown`, overlay do `AppDatePicker`): não são diálogos de tela.
- Backend e dados: nada.

## 9. Deixado ao executor

- Grafia dos nomes (`actions`, `exit`, `extra`, `hint`, `busy`, `xs`) desde que o contrato de §6.1
  valha.
- O nome do visualizador único e onde mora o componente de aviso.
- As chaves i18n novas (mensagens que descem do título para o corpo), nos três idiomas.
- O enquadramento de cada diálogo na tabela de §6.3, registrado no plano.
- A divisão em tasks (até 10, contando a passada visual).

## Verificação externa

Nenhuma. O bloco cobre frontend (wrappers de diálogo em `shared/ui`, os diálogos de tela das
features, `brand-theme.css`, i18n) e a rule com o `DESIGN.md`, tudo dentro do repositório e
entregue pelo deploy normal da `main`. `efeito_externo: nao`.
