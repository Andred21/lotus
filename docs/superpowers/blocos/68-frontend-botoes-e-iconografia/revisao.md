# 68 — Revisão

## Em aberto

## Rodada 2 — `c5c76ade..4658bc17` — 2026-11-28 · Lente 1: opus · Lente 2: não despachada

Lente 2: não despachada — nenhum achado nesta rodada.

O João aprovou corrigir Q-1 e Q-2 da rodada 1 e aplicar a regra do padrão reincidente. O commit
`4658bc17` fez as duas coisas, e a lente 1 confirmou que ele fecha os dois achados sem abrir
problema novo:

- **Q-1**: o ramo com rótulo do `AppFileUpload` agora usa
  `props.chooseOptions?.icon ?? UPLOAD_ICON_OPTIONS.icon` em bold (`AppFileUpload.tsx:168`).
  - O "Elegir" do `ImportDialog` não passa `chooseOptions` e recebe o ícone de enviar.
  - Saiu o `icon: 'upload'` repetido em `AppFileSlot`, `DocumentTypeCard` e `EvaluacionesCard`.
    Isso paga a parte do ícone da M7.
  - Os testes cobrem os dois ramos e o ícone passado pelo chamador.
- **Q-2**: agora `fileHue = !soIcone && variant === 'secondary'` (`AppButton.tsx:44`).
  - Os 4 sítios com rótulo continuam `secondary` e continuam coloridos.
  - Um `it.each` prova que o ícone segue o rótulo no primário, no compact, sem papel e com
    severidade.
- **Regra do padrão reincidente**: aplicada em `.claude/rules/frontend-estilizacao.md` §Ícone (o
  default de ícone mora no wrapper, em todos os ramos). A cor do tipo ficou restrita ao
  secundário, na rule e no `DESIGN.md`.

A lente 1 conferiu no `4658bc17`: `pnpm lint` exit 0, `tsc` sem erro, `vitest run` com 322
arquivos e 2745 testes, e nenhum import novo de `primereact` nem entre features. O Q-3 (Menor)
continua só registrado.

Fora da contagem: o comentário de `frontend/src/shared/ui/AppIcon/fileType.ts:5` ainda diz que o
`FILE_TYPE_HUE` vale para "um `AppButton` com rótulo" e não cita a restrição ao secundário. Não está
errado, só ficou menos preciso que a rule.

## Rodada 1 — `c5c76ade..80d328d2` — 2026-11-28 · Lente 1: opus · Lente 2: sonnet

Classificação: baixo risco. É frontend visual, com `executor: claude`. Não toca schema,
`generated.ts`, auth nem RBAC. Os arquivos de `certification/` mudam só a UI de botão.

| # | Severidade | Achado | Veredito | Evidência | Situação |
|---|---|---|---|---|---|
| Q-1 | Importante | No ramo com rótulo, o `AppFileUpload` não tem ícone default. Quando o sítio não passa `chooseOptions.icon`, o Prime desenha o `PlusIcon` interno dele: um SVG fora do registro Phosphor e sem bold. O "Elegir" do `ImportDialog` sai com esse "+" ao lado do "Plantilla", que é Phosphor bold. O ramo só-ícone tem o default (`:151`) e o ramo com rótulo, reescrito neste bloco, não tem. Fere a spec §2 (anti-objetivo: dois pesos na mesma barra) e §6.2, e a rule `frontend-estilizacao.md` §Ícone. | CONFIRMED | `frontend/src/shared/ui/AppFileUpload/AppFileUpload.tsx:166`, `frontend/src/shared/ui/AppIcon/renderIcon.tsx:46`, `node_modules/primereact/fileupload/fileupload.cjs.js:990`, `frontend/src/features/operation/components/Enrollment/ImportDialog.tsx:77-79` | aguarda o João |
| Q-2 | Importante | O matiz do tipo de arquivo pinta o ícone de qualquer `AppButton` com rótulo, porque `fileHue = !soIcone` não olha `variant`. A rule generaliza o caso ("com rótulo, o ícone sai na cor do tipo"). No primário o contraste fica entre 1,02 e 1,49:1 no tema claro e entre 1,65 e 2,60:1 no escuro e no escopo navy, longe dos 3:1 da spec. O teste de contraste só mede sobre o secundário. Hoje o defeito está latente, porque os 4 sítios são `secondary`. O risco é o bloco 69: o primário "Descargar PDF" do `CertificateViewDialog` segue a rule e sai com o ícone invisível. | CONFIRMED | `frontend/src/shared/ui/AppButton/AppButton.tsx:41`, `frontend/src/shared/ui/AppIcon/IconGlyph.tsx:23` (a cor entra por `style` inline, e a classe do primário não a sobrescreve), `.claude/rules/frontend-estilizacao.md:107`, `frontend/src/shared/styles/brand-theme.css:163-164` (paradas do primário) | aguarda o João |
| Q-3 | Menor | O helper de teste `dicaAoPassar` (`mouseEnter` mais `waitFor('.p-tooltip')`) está copiado em 4 testes de feature, com o comentário idêntico, e inline num quinto. O lugar dele é `src/shared/testing/`. | CONFIRMED | `frontend/src/features/identity/components/Student/StudentCertificateCellPdf.test.tsx:88-95`, `frontend/src/features/catalog/components/Course/ModuleFields.test.tsx:103`, `frontend/src/features/catalog/components/Course/RedatorCard.test.tsx:38`, `frontend/src/features/commercial/components/Budget/QuoteRow.test.tsx:126`, `frontend/src/features/commercial/components/Client/ContactCard.test.tsx:37-42` | registrado; não bloqueia |

Placar: Crítico: 0 confirmados, 0 plausíveis, 0 refutados · Importante: 2 confirmados,
0 plausíveis, 0 refutados · Menor: 1 confirmado, 0 plausíveis, 0 refutados

Sobre o Q-2, o verificador da lente 2 não recalculou o contraste. A sessão principal o recalculou
pela fórmula WCAG sobre as paradas de `brand-theme.css:163-164` e chegou aos mesmos números da
lente 1.

O que a lente 1 conferiu e achou limpo:

- Lei 6: só `shared/ui` importa `primereact` e `@phosphor-icons`, e nenhuma feature importa outra.
- `pnpm lint` sai com exit 0 no `80d328d2`.
- As chaves e os variants removidos não sobram em uso.
- O `ModuleTab` leva o ícone às 14 abas.
- O escopo navy não vaza para o `.p-dialog-content`.

Ficaram fora da contagem os itens que `rulings.md` já registra: o `outlined` do Rechazar, o
`tooltipOptions` literal em 5 sítios, o sentido largo do `close`, e M2, M4 e M7 como dívida.

### Padrão reincidente

O Q-1 repete uma correção que o próprio `AppFileUpload` já fez antes. O comentário do ramo
só-ícone registra que `AppFileSlot`, `AppPhotoField` e o cartão da turma pediam cada um o mesmo
`chooseOptions`, e por isso o default foi para o wrapper. O ramo com rótulo, novo neste bloco,
recriou o problema: três sítios repetem `icon: 'upload'` e o quarto esqueceu. A forma é a mesma
que o `AppPassword.tsx` registra como causa de quatro achados: metade da regra fica no wrapper e
metade no chamador.

Texto proposto para `.claude/rules/frontend-estilizacao.md` §Ícone. Fica só como proposta: entra
na rule se o João aprovar.

> **O default de ícone mora no wrapper dono do controle, em todos os ramos dele**: com e sem
> rótulo, carregando, desabilitado. O sítio só sobrescreve e nunca é ele quem garante que o ícone
> exista ou saia do registro. O wrapper que entrega ao Prime um slot `icon` vazio deixa o Prime
> desenhar o SVG interno dele, fora do Phosphor e do peso de ação. O mecanismo é um teste do
> wrapper por ramo, que compara o `innerHTML` do svg com o `AppIcon` de referência.
