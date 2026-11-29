# Bloco 69 — Diálogos padronizados — plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** todo diálogo de tela do Lotus na família navy, com o mesmo rodapé declarado por props, tamanho por tipo de conteúdo, trava de fechamento, uma grafia de erro e aviso, títulos numa gramática só e um visualizador de certificado único.

**Architecture:** o `AppDialog` ganha `actions` + `busy` + o degrau `xs` e passa a desenhar o rodapé; `ConfirmDialog` e `CrudDialog` passam a montá-lo com essas props; os diálogos de tela migram feature a feature; no fim, `footer` sai do tipo (rodapé à mão deixa de compilar) e a rule conta o contrato.

**Tech Stack:** React 19 + TS, PrimeReact 10.9.8 (via `shared/ui`), Tailwind v4, Vitest + Testing Library, i18next.

**Spec:** `docs/superpowers/blocos/69-frontend-dialogos-padronizados/spec.md`

## Global Constraints

- Features não importam PrimeReact nem outra feature (ADR-05). Tudo de diálogo novo nasce em `frontend/src/shared/ui/`.
- Papéis de botão do 68 intocados: saída = `variant="secondary"`; primário = `variant="primary"`; extra = `text` com ícone (D10); confirmação `warning`/`danger` = `severity` preenchida.
- Ordem do rodapé, esquerda→direita: `hint` · `extra` · `exit` · `primary` (spec §6.1).
- Saída sempre renderizada; rótulo default `t('common.cancel')` com `primary`, `t('common.close')` sem (D6).
- `busy` trava X (`closable=false`), Esc (`closeOnEscape=false`), saída e `extra` (`disabled`), e põe o primário em `loading` (D11). Não existe primário em `loading` sem `busy`.
- Tamanhos: `xs` 28rem · `sm` 32rem · `md` 48rem · `lg` até 84rem maximizável (spec §6.3). Só `lg` maximiza.
- i18n: pt-BR, es-CL e en com chaves idênticas (`frontend/src/shared/config/locales/*.json`).
- Comandos de frontend rodam em `frontend/`: `pnpm test <arquivo>`, `pnpm lint`, `pnpm build`. Ler o exit code, não só a contagem (observação 0028 do task-observer).
- Contraste: texto ≥ 4,5:1, ícone ≥ 3:1, nos dois temas e no navy.

## Review Focus

1. **Diálogo com `busy` e guarda de rascunho juntos** (`CrudDialog` com `guard`, `QuoteWizard`): durante o envio, Esc/X não podem abrir o "¿Descartar?" — trava vence a guarda. Teste na Task 3 (`CrudDialog`) e na Task 7 (`QuoteWizard`).
2. **Picker de redator, erro 422 de designação**: o diálogo fica aberto, o erro aparece dentro, e um novo clique de escolha funciona depois do erro. Teste na Task 5.
3. **Confirmação de inelegível que falha**: a confirmação não pode sumir antes da resposta, nem deixar o picker fechado com o erro órfão. Teste na Task 5.
4. **Visualizador de certificado revogado aberto pela Emissão** (linha já emitida e depois revogada): título "Certificado {{code}}", estado e revogação visíveis. Teste na Task 6.
5. **Pré-visualização de formato sem preview**: o "Descargar" do rodapé é o único baixar na tela (o do corpo saiu), e é um link com `download`. Teste na Task 3.

---

### Task 1: `AppDialog` com `actions`, `busy` e `xs`; banner de aviso

**Files:**
- Modify: `frontend/src/shared/ui/AppDialog/AppDialog.tsx`, `frontend/src/shared/ui/AppDialog/style.ts`, `frontend/src/shared/ui/AppDialog/index.ts`
- Create: `frontend/src/shared/ui/AppDialog/DialogFooter.tsx` (interno, fora do barrel)
- Modify: `frontend/src/shared/ui/FormField/FormField.tsx`, `frontend/src/shared/ui/FormField/index.ts`, `frontend/src/shared/ui/index.ts` (se o barrel raiz reexporta)
- Test: `frontend/src/shared/ui/AppDialog/AppDialog.test.tsx`, `frontend/src/shared/ui/FormField/FormField.test.tsx`

**Interfaces:**
- Produces:
  - `type DialogAction = { label: string; icon: IconProp; onClick?: () => void; href?: string; download?: string | boolean; disabled?: boolean; type?: 'button' | 'submit'; form?: string; describedBy?: string }` (`describedBy` vira `aria-describedby`; o `ConfirmDialog` usa no motivo do confirmar apagado)
  - `type AppDialogActions = { exit?: { label?: string; onClick?: () => void }; primary?: DialogAction & { severity?: 'warning' | 'danger' }; extra?: DialogAction; hint?: ReactNode }`
  - `AppDialogProps` = hoje + `actions?: AppDialogActions` + `busy?: boolean`; `AppDialogSize = 'xs' | 'sm' | 'md' | 'lg'`. **`footer` continua no tipo nesta task** (sai na Task 8), mas, se `actions` vier, `footer` é ignorado.
  - `FormWarningBanner({ message }: { message?: ReactNode | null })` em `FormField.tsx`: mesma caixa do `FormErrorBanner` `box`, com `warningSurface`/`warningText` de `shared/styles/tokens`, `role="status"`.

- [ ] **Step 1: Testes que falham** em `AppDialog.test.tsx`:
  - `rodapé sempre presente: sem actions, mostra só Cerrar secondary que chama onHide`
  - `com primary, a saída default é Cancelar; ordem hint, extra, exit, primary` — consulta `.p-dialog-footer` e compara a ordem dos textos.
  - `saída é secondary e extra é text` — classes do papel (`AppButton` com `variant="secondary"` → a classe que o `AppButton.test.tsx` já usa para o secundário).
  - `busy: sem botão de fechar no header, Esc não chama onHide, saída e extra disabled, primário com p-button-loading`
  - `primary.severity="danger" pinta p-button-danger e não o primário de marca`
  - `primary com href renderiza <a> com download` (`getByRole('link', { name })`, atributo `download`).
  - `size xs: root com max-w-[28rem], sem botão de maximizar`
- [ ] **Step 2:** `pnpm test src/shared/ui/AppDialog` — FAIL nos 7.
- [ ] **Step 3:** implementar `DialogFooter` (desenha a ordem e os papéis; primário com `href` reaproveita o caminho do `AppDownloadButton`/`AppButton` como link) e ligar em `AppDialog`: com `actions` ou sem `footer`, o rodapé é o `DialogFooter`; `busy` liga `closable={false}` e `closeOnEscape={false}`; `xs` = `max-w-[28rem]` em `TETO`.
- [ ] **Step 4:** teste `FormWarningBanner: role status, caixa de aviso, nada sem message` em `FormField.test.tsx`; implementar.
- [ ] **Step 5:** `pnpm test src/shared/ui/AppDialog src/shared/ui/FormField` PASS; `pnpm build` PASS (nenhum chamador quebra: `footer` segue aceito).
- [ ] **Step 6:** commit `feat(69): AppDialog com rodapé por props, busy e degrau xs`.

### Task 2: `ConfirmDialog` na família navy; M2

**Files:**
- Modify: `frontend/src/shared/ui/ConfirmDialog/ConfirmDialog.tsx`, `frontend/src/shared/ui/ConfirmDialog/style.ts`
- Modify: `frontend/src/shared/styles/brand-theme.css` (escopo `.lotus-dialog`, ≈ linhas 465–530)
- Test: `frontend/src/shared/ui/ConfirmDialog/ConfirmDialog.test.tsx`, `frontend/src/shared/ui/ArchiveConfirmDialog/ArchiveConfirmDialog.test.tsx`, `frontend/src/shared/ui/DiscardChangesDialog/DiscardChangesDialog.test.tsx`

**Interfaces:**
- Consumes: `AppDialog` com `size="xs"`, `actions`, `busy` (Task 1).
- Produces: `ConfirmDialog` com a mesma API pública de hoje (`visible, title, message, children, confirmLabel, cancelLabel, confirmIcon, confirmDisabled, confirmDisabledReason, severity, pending, error, onConfirm, onCancel`). `confirmSeverityStyle` perde `stripe`.

- [ ] **Step 1: Testes que falham** em `ConfirmDialog.test.tsx`:
  - `root com lotus-dialog e max-w-[28rem]`
  - `sem faixa: root sem border-top inline` (substitui o teste que hoje afirma a faixa, se houver — ler o arquivo e trocar, não acumular)
  - `ícone de severidade no header, dentro de .p-dialog-header` para as três severidades
  - `pending = busy: sem X, Esc inerte, Cancelar disabled, confirmar loading`
  - `cancelLabel substitui o rótulo da saída`; `confirmDisabledReason vira aria-describedby do confirmar` (já existentes: mantê-los verdes).
- [ ] **Step 2:** `pnpm test src/shared/ui/ConfirmDialog` — FAIL.
- [ ] **Step 3:** montar `AppDialog size="xs"` com `actions={{ exit: { label: cancelLabel, onClick: onCancel }, primary: { label, icon: confirmIcon, onClick: onConfirm, disabled: confirmDisabled, severity: severity === 'confirm' ? undefined : severity } }}` e `busy={pending}`; tirar `borderTop`. O motivo do confirmar apagado entra por `primary.describedBy`.
- [ ] **Step 4: M2.** No escopo `.lotus-dialog .p-dialog-header`, título e ícones de header usam `var(--shell-ink)` (oklch 86,9%) enquanto os papéis navy usam `#ffffff` (`--btn-secondary-ink`/`--btn-tertiary-ink`, linhas ≈ 521 e 529). Unificar no `#ffffff` por uma variável só do escopo navy de diálogo. Antes de mudar, conferir no `git log -p` do 68 (`rulings.md:21`) que é essa a dupla; se for outra, unificar a outra e registrar no commit.
- [ ] **Step 5:** ajustar `ArchiveConfirmDialog.test.tsx` e `DiscardChangesDialog.test.tsx` só onde afirmavam a moldura antiga; `pnpm test src/shared/ui` PASS; `pnpm build` PASS.
- [ ] **Step 6:** commit `feat(69): ConfirmDialog na família navy, severidade no ícone`.

### Task 3: `CrudDialog` e `AppFilePreviewDialog` sobre a API; cabeçalho (UI-07)

**Files:**
- Modify: `frontend/src/shared/ui/CrudDialog/CrudDialog.tsx`, `frontend/src/shared/ui/AppFilePreviewDialog/AppFilePreviewDialog.tsx`
- Test: `frontend/src/shared/ui/CrudDialog/CrudDialog.test.tsx`, `frontend/src/shared/ui/AppFilePreviewDialog/AppFilePreviewDialog.test.tsx`

**Interfaces:**
- Consumes: Task 1.
- Produces: `CrudDialog` com a API de hoje; `closeBlocked` e `pending` passam a `busy` (`busy = pending || closeBlocked`). `AppFilePreviewDialog` com a API de hoje.

- [ ] **Step 1: Testes que falham** em `CrudDialog.test.tsx`:
  - `view: Cerrar secondary + Editar primary; edit: Cancelar secondary + Guardar primary submit`
  - `pending trava X, Esc e Cancelar e não abre o descarte` (Review Focus 1: com `guard` sujo, Esc durante `pending` não chama `guard.confirmDiscard`)
  - `cabeçalho: título com truncate e min-w-0, headerExtra shrink-0, container flex-wrap`
  - Os testes de foco (envio reprovado, abertura, Editar→edição) e de Enter-envia seguem verdes sem edição; se algum quebrar, é regressão, não teste a ajustar.
- [ ] **Step 2: Testes que falham** em `AppFilePreviewDialog.test.tsx`:
  - `rodapé com Cerrar e Descargar primário como link com download, para imagem, PDF e formato sem preview`
  - `formato sem preview: um único link de download na tela` (Review Focus 5)
- [ ] **Step 3:** `pnpm test src/shared/ui/CrudDialog src/shared/ui/AppFilePreviewDialog` — FAIL.
- [ ] **Step 4:** `CrudDialog`: rodapé por `actions` com o `key` por modo preservado (o `DialogFooter` aceita `key` vindo do chamador, ou o `CrudDialog` passa `actions` distintos por modo e o `DialogFooter` recebe `key={mode}` — o teste de "Editar não envia" decide). Cabeçalho: `<div className="flex flex-wrap items-center gap-x-4 gap-y-1 pr-6 min-w-0"><span className="min-w-0 truncate" title={title}>…</span><div className="shrink-0">{headerExtra}</div></div>`.
- [ ] **Step 5:** `AppFilePreviewDialog`: `actions={{ primary: { label: t('common.download'), icon: 'download', href: file.download_url, download: file.original_name } }}`; tirar o `AppDownloadButton` do corpo no ramo sem preview.
- [ ] **Step 6:** `pnpm test src/shared/ui src/features` PASS (os 7 cadastros e as 8 telas de preview consultam botão por nome; nomes iguais); `pnpm build` PASS.
- [ ] **Step 7:** commit `feat(69): CrudDialog e pré-visualização no rodapé padrão; cabeçalho quebra a 390`.

### Task 4: Operação — matrícula, resultado, importação

**Files:**
- Modify: `frontend/src/features/operation/components/Enrollment/EnrollStudentForm.tsx`, `RegisterResultDialog.tsx`, `ImportDialog.tsx`, `MoveConfirmDialog.tsx` (mesma pasta)
- Modify (se o `pending` não chegar ao diálogo): `frontend/src/features/operation/hooks/useImportStudentsFlow.ts` e o hook que abre o `MoveConfirmDialog`
- Test: `EnrollStudentForm.test.tsx`, `RegisterResultDialog.test.tsx`, `ImportDialog.test.tsx` (mesma pasta), `EnrollmentSection.test.tsx`

**Interfaces:**
- Consumes: Tasks 1 e 2 (`actions`, `busy`, `FormWarningBanner`, `ConfirmDialog.pending`).

- [ ] **Step 1: Testes que falham:**
  - `EnrollStudentForm`: `primário com ícone (Verificar: 'search'; Matricular: 'userPlus' ou o mais próximo no registro AppIcon) e busy durante a mutação; erro no FormErrorBanner, não em <p>`.
  - `RegisterResultDialog`: `primário Guardar com ícone check; busy trava Esc; aviso no FormWarningBanner`.
  - `ImportDialog`: `envio: rodapé só com Cerrar`; `triagem: hint, Cancelar, Confirmar N filas com ícone check`; `resultado com erros: Cerrar secondary à esquerda, Corregir filas rechazadas primary à direita (D8)`; `resultado sem erros: só Cerrar`; `erro em FormErrorBanner`.
  - `MoveConfirmDialog`: `pending da mutação chega como busy`.
- [ ] **Step 2:** rodar os quatro arquivos — FAIL.
- [ ] **Step 3:** migrar cada `footer=` para `actions`/`busy`; `<p>` em `dangerText` → `FormErrorBanner`; `<p>` âmbar → `FormWarningBanner`; tamanhos conferidos contra spec §6.3 (todos já batem: `sm`, `sm`, `lg`).
- [ ] **Step 4:** rodar os quatro arquivos e `pnpm test src/features/operation` PASS; `pnpm build` PASS.
- [ ] **Step 5:** commit `feat(69): diálogos de matrícula e importação no rodapé padrão`.

### Task 5: Operação — picker de redator espera a designação (D14)

**Files:**
- Modify: `frontend/src/features/operation/components/Turma/RedatorDesignation.tsx`, o hook `useRedatorPicker` (localizar: `grep -rn "export function useRedatorPicker" frontend/src/features/operation`)
- Test: `frontend/src/features/operation/components/Turma/RedatorDesignation.aviso.test.tsx` e um novo `RedatorDesignation.picker.test.tsx`

**Interfaces:**
- Consumes: Tasks 1 e 2.
- Produces: `useRedatorPicker` devolve erros separados — `designateError` (mostrado no diálogo) e `removeError` (mostrado na tela, perto do Remover) — no lugar do `error` único; `pick` e `confirmPick` fecham só no `onSuccess`.

- [ ] **Step 1: Testes que falham** (`RedatorDesignation.picker.test.tsx`, API mockada como nos testes vizinhos):
  - `escolher mantém o diálogo aberto com busy até a resposta e fecha no sucesso`
  - `422 na designação: diálogo segue aberto, erro no FormErrorBanner dentro dele, nova escolha funciona` (Review Focus 2)
  - `inelegível: confirmação fica aberta com pending até a resposta; no erro, mostra o erro na confirmação e o picker não fecha` (Review Focus 3)
  - `erro do Remover aparece na tela, não no diálogo`
  - `picker no tamanho md, rodapé só com Cerrar`
- [ ] **Step 2:** rodar — FAIL.
- [ ] **Step 3:** implementar no hook (`mutate(…, { onSuccess: close })`, erro por mutação) e no componente (`AppDialog size="md" busy={designate.isPending}`, `FormErrorBanner` dentro; `ConfirmDialog pending error`).
- [ ] **Step 4:** `pnpm test src/features/operation/components/Turma` PASS; `pnpm build` PASS.
- [ ] **Step 5:** commit `feat(69): picker de redator espera a designação e mostra o erro dentro`.

### Task 6: Certificação — visualizador único, emissão em lote, reemitir

**Files:**
- Create: `frontend/src/features/certification/components/CertificateDialog.tsx` (nome do executor; substitui os dois)
- Delete: `frontend/src/features/certification/components/Emission/IssuedDialog.tsx`, `frontend/src/features/certification/components/Historial/CertificateViewDialog.tsx`
- Modify: `Emission/EmissionPanel.tsx`, `Emission/BatchIssueDialog.tsx`, `Emission/ConfirmIssueDialog.tsx`, `Emission/RedatorFirmaWarning.tsx` (localizar), `Historial/HistorialDialogs.tsx`, `Historial/ReissueDialog.tsx`
- Modify: `frontend/src/shared/config/locales/{pt-BR,es-CL,en}.json` — só as chaves desta task: nasce `certificate.dialogTitle` ("Certificado {{code}}" nos três), nasce `certificate.reissueConfirmTitle` (pt "Reemitir o certificado?", es "¿Reemitir el certificado?", en "Reissue the certificate?"); somem `certificate.issuedTitle` e `certificate.viewTitle`.
- Test: `Historial/CertificateViewDialog.test.tsx` vira `CertificateDialog.test.tsx` (mover e reescrever); `EmissionPanel.test.tsx`, `HistorialDialogs.test.tsx`, `BatchIssueDialog.test.tsx`, `ConfirmIssueDialog.test.tsx`

**Interfaces:**
- Consumes: Tasks 1 e 2.
- Produces: `CertificateDialog({ certificateId, certificate, loading, error, onRetry, onHide })` — as props de hoje; `ConfirmIssueDialog` ganha `title?: string` (default o de hoje).

- [ ] **Step 1: Testes que falham** (`CertificateDialog.test.tsx`):
  - `título Certificado {{code}}; cartão do folio em cima; RUT, vigência e estado embaixo; aluno e curso não repetem nos campos`
  - `revogado: tag de estado revogado, data e motivo` (Review Focus 4, aberto pelo caminho da Emissão em `EmissionPanel.test.tsx`)
  - `md; rodapé Cerrar + Descargar PDF primary com ícone download; busy com pdf.pending`
  - `erro de popup em FormErrorBanner`; erro de carga em `AppErrorState` (manter o `detail` cru do Histórico se o comentário de `CertificateViewDialog.tsx:55-62` valer para os dois caminhos; senão decidir e registrar no commit)
  - `ReissueDialog`: `ramos carregando, erro e bloqueado em xs com rodapé Cerrar; bloqueado com FormWarningBanner; ramo ok abre ConfirmIssueDialog com título de reemissão`
  - `BatchIssueDialog`: `busy trava Esc na confirmação; relatório só com Cerrar; aviso de firma em FormWarningBanner`
- [ ] **Step 2:** rodar — FAIL.
- [ ] **Step 3:** implementar; `EmissionPanel` e `HistorialDialogs` abrem `CertificateDialog`; `RedatorFirmaWarning` passa a renderizar `FormWarningBanner` (ou some, se virar só a mensagem — decidir pelo número de usos).
- [ ] **Step 4:** `pnpm test src/features/certification` PASS; `pnpm build` PASS; `grep -rn "issuedTitle\|viewTitle" frontend/src` vazio.
- [ ] **Step 5:** commit `feat(69): visualizador único de certificado e certificação no rodapé padrão`.

### Task 7: Cotação e gramática dos títulos

**Files:**
- Modify: `frontend/src/features/commercial/components/Budget/QuoteWizard.tsx`, `frontend/src/features/commercial/components/Budget/BudgetDialog.tsx`
- Modify: `frontend/src/shared/config/locales/{pt-BR,es-CL,en}.json`
- Test: `QuoteWizard.guard.test.tsx`, `QuoteWizard.reason.test.tsx`, `BudgetOverlays.test.tsx`, `ConcludePanel.test.tsx`, `RevokeDialog.test.tsx`, `RedatorDesignation.aviso.test.tsx` (só onde afirmam texto de título); um `locales.titles.test.ts` novo em `frontend/src/shared/config/locales/`

**Interfaces:**
- Consumes: Task 1 (`extra`, `hint`, `busy`).

- [ ] **Step 1: Testes que falham:**
  - `QuoteWizard`: `passo 1: hint, Cancelar, Seguinte primary com arrowRight`; `passo 2: Volver text com arrowLeft à esquerda de Cancelar, Guardar/Crear primary com check`; `busy no envio trava Esc e não abre o descarte` (Review Focus 1); `edição: título é "Cotización {{code}}"`; `erro de course_id em FormErrorBanner ou no FormField, não em <p>`.
  - `locales.titles.test.ts`: as chaves de título de §6.6 existem nos três idiomas e as de confirmação terminam em `?` (lista explícita: `certificate.confirmTitle`, `operation.conclusion.confirmTitle`, `certificate.revokeTitle`, `operation.enrollment.move.title`, `operation.redator.confirmIneligibleTitle`, `certificate.exportZipTitle`, `certificate.exportPlanillaTitle`, mais as que já são pergunta — o executor confirma os caminhos exatos das chaves no JSON).
- [ ] **Step 2:** rodar — FAIL.
- [ ] **Step 3: Títulos (es; pt e en no mesmo padrão):**
  - `certificate.confirmTitle` → "¿Emitir el certificado?"
  - `operation.conclusion.confirmTitle` → "¿Concluir la turma {{name}}?"
  - `certificate.revokeTitle` → "¿Revocar el certificado {{code}}?" (conferir se o chamador passa `code`; se não, passar)
  - `operation.enrollment.move.title` → "¿Mover al alumno de cliente?"; a frase de hoje ("El alumno pertenece a otro cliente") desce para a mensagem do corpo
  - `operation.redator.confirmIneligibleTitle` → "¿Designar instructor no idóneo?"
  - `certificate.exportZipTitle` → "¿Descargar ZIP de PDF?"; `certificate.exportPlanillaTitle` → "¿Exportar planilla?"
  - `certificate.reissue` (título do `ReissueDialog`) → "Reemitir certificado"
  - en: `operation.redator.pickerTitle` "Assign redator" → "Assign instructor"
  - `quote.edit` deixa de ser título: o `QuoteWizard` em edição usa o código (chave nova `quote.titleWithCode` ou o código cru, como os outros cadastros).
- [ ] **Step 4:** `QuoteWizard`: `footer=` → `actions` (`hint` no passo 1, `extra` Volver no passo 2) e `busy`; `BudgetDialog`: a dica em `<p>` com fundo `surface-ground` fica como está (não é aviso nem erro) — só conferir `md`.
- [ ] **Step 5:** `pnpm test src/features src/shared/config` PASS; `pnpm build` PASS.
- [ ] **Step 6:** commit `feat(69): cotação no rodapé padrão e gramática dos títulos`.

### Task 8: `footer` fora do tipo, catraca, `FormSection`, rule e DESIGN.md

**Files:**
- Modify: `frontend/src/shared/ui/AppDialog/AppDialog.tsx` (tirar `footer` do tipo), `frontend/src/shared/ui/AppDialog/DialogFrame.tsx` (doc)
- Modify: `frontend/eslint.config.js` (catraca de `DialogFrame`)
- Modify: diálogos com cabeçalho de seção à mão (recenseados no Step 3)
- Modify: `.claude/rules/frontend-estilizacao.md`, `DESIGN.md` (raiz do repo; localizar)
- Test: `frontend/src/shared/ui/AppDialog/AppDialog.test.tsx`

**Interfaces:**
- Consumes: Tasks 1–7 (nenhum chamador passa `footer`).

- [ ] **Step 1:** `AppDialogProps = Omit<DialogProps, 'maximizable' | 'footer'> & {…}`; teste de tipo com `// @ts-expect-error footer` em `AppDialog.test.tsx`. `pnpm build` PASS prova que nenhum chamador sobrou.
- [ ] **Step 2: Catraca.** `no-restricted-imports` de `primereact/dialog` fora de `shared/ui` já existe (`eslint.config.js` ≈ 834 e 967, grupo `primereact`): só registrar no commit. Nova: importar `DialogFrame` (caminho com `AppDialog/DialogFrame`) fora de `shared/ui/AppDialog/` reprova, com mensagem apontando o `AppDialog`. Provar com um arquivo temporário que importa e o `pnpm lint` reprova; apagar.
- [ ] **Step 3: `FormSection`.** `grep -rn "SectionLabel\|<h3" frontend/src/features --include=*Dialog*.tsx` mais os corpos dos diálogos de Tasks 4–7; todo cabeçalho de seção dentro de diálogo vira `FormSection`. Lista do que mudou no commit.
- [ ] **Step 3b: Tamanhos.** `grep -rn "size=\"\(xs\|sm\|md\|lg\)\"" frontend/src/features frontend/src/shared/ui --include=*.tsx` e conferir cada diálogo contra spec §6.3; tabela diálogo × tamanho × linha da regra no commit. Desvio corrige aqui.
- [ ] **Step 4: Rule.** Em `.claude/rules/frontend-estilizacao.md`: reescrever a linha "Secundária de diálogo (Cancelar/Cerrar) é `text`…" (≈ linha 57) para "Saída de diálogo é `secondary`, sempre presente, desenhada pelo `AppDialog`"; nova seção "Diálogo" com a tabela de tamanhos (spec §6.3), o contrato do rodapé (§6.1) e o `busy`, a grafia de erro e aviso (§6.5) e a gramática dos títulos (§6.6), cada item com o mecanismo (`footer` fora do tipo, `AppDialog.test.tsx`, catraca de `DialogFrame`, `locales.titles.test.ts`).
- [ ] **Step 5: DESIGN.md.** A seção de diálogo passa a uma família navy; confirmação com severidade no ícone do cabeçalho, sem faixa.
- [ ] **Step 6:** `pnpm lint`, `pnpm test`, `pnpm build` PASS (exit 0 nos três).
- [ ] **Step 7:** commit `feat(69): rodapé à mão deixa de compilar; rule e DESIGN.md do diálogo`.

### Task 9: Passada visual e contraste

**Files:**
- Create: `docs/superpowers/blocos/69-frontend-dialogos-padronizados/visual/*.png`, `docs/superpowers/blocos/69-frontend-dialogos-padronizados/passada-visual.md`

**Interfaces:**
- Consumes: Tasks 1–8 mescladas na lane; stack da lane no ar (`docker compose up -d` na raiz da lane, Vite na porta 5174, backend 8081, offset +1).

- [ ] **Step 1:** subir o stack da lane e o Vite. Rotas (conferir no `AppRouter` antes): Pessoas › Redatores (abrir redator em `view` e `edit`), Operação › detalhe da turma (matricular, resultado acadêmico, importar planilha nos três passos, designar redator), Comercial › orçamento (nova cotação, passos 1 e 2; aprovar = `confirm`; arquivar = `warning`; excluir = `danger`), Certificados › Emissão (emitir, ver emitido) e Histórico (ver, revogado), qualquer documento com pré-visualização (PDF e formato sem preview).
- [ ] **Step 2:** capturar, nos dois temas, a 1440×900 e 390×844, cada item de spec §7.4. Nome: `<diálogo>-<tema>-<largura>.png`.
- [ ] **Step 3:** a 390, o redator em `edit` sem rolagem horizontal (`document.documentElement.scrollWidth === innerWidth` medido e anotado). Se transbordar por outra causa que não o cabeçalho, corrigir na Task 3 (reabrir) e recapturar.
- [ ] **Step 4:** medir e registrar em `passada-visual.md`: ícone de severidade sobre o seu chip, no navy, nas três severidades (≥ 3:1); título e ícones do header navy após M2 (≥ 4,5:1 texto, ≥ 3:1 ícone).
- [ ] **Step 5:** veredito por item de spec §7 (1–7) em `passada-visual.md`.
- [ ] **Step 6:** commit `docs(69): passada visual e contraste dos diálogos`.

## Grupos paralelos

| Grupo | Tasks | Files: disjuntos | Aresta Consumes/Produces |
|---|---|---|---|
| G1 | 4, 5 | sim (`Enrollment/*` × `Turma/RedatorDesignation*` + `useRedatorPicker`) | nenhuma entre elas (ambas consomem só 1 e 2) |

Validação por par: 4×5 sem interseção de `Files:`. A Task 6 fica fora de G1 por tocar os locales
(como a 7). A 7 e a 6 compartilham os três JSON de locale: em série. Task fora de grupo executa e
revisa uma a uma. Ordem: 1 → 2 → 3 → G1 (4 ∥ 5) → 6 → 7 → 8 → 9.

## Handoff de execução

- `executor: claude` — toca lei do §5 (item 6, fronteira de `shared/ui`), muda API de wrapper
  usada por 27 diálogos e tem julgamento fora do plano (causa da UI-07, recenseamento de
  `FormSection`, M2).
- Sessão: `opus`, esforço da sessão do `/executar-bloco`.
- Papéis (`.claude/papeis.md`): `implementador-integracao` nas Tasks 1–8 (multi-arquivo, decisão de
  padrão); `revisor-task` por task; `re-revisor` e `corretor-tardio` se houver rodada de correção;
  `revisor-branch` no fim. A Task 9 (passada visual com navegador) roda na sessão principal.
- `paths_autorizados`: não se aplica (`executor: claude`).
