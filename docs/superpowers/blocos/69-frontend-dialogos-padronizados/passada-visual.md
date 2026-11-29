# Bloco 69: passada visual e contraste dos diálogos

Task 9. Rodada de correção (achados A, B, C) no fim deste arquivo. Feita em navegador real (Chromium via playwright-cli) contra a stack da lane (Vite 5174, backend 8081),
HEAD `b3636019`, idioma es-CL, tema claro e escuro, 1440×900 e 390×844. Na primeira rodada nenhum código foi alterado e o que reprovou foi registrado; depois o controlador mandou corrigir A, B e C (seção "Correção" abaixo). Os PNG ficam só no disco (ignorados pelo git). Capturas em `visual/<diálogo>-<tema>-<largura>.png`.

## Veredito por item do critério de aceite (spec §7)

| # | Item | Veredito | Evidência |
|---|---|---|---|
| 1 | `pnpm build`, `lint`, `test` verdes | PASS | build exit 0; lint exit 0; vitest 331 arquivos, 2879 testes, exit 0 (árvore limpa em `b3636019`) |
| 2 | Nenhum diálogo com rodapé à mão, nenhum sem rodapé | PASS | único `footer=` em `src` é o `DialogFooter` dentro de `AppDialog.tsx`; `primereact/dialog` só em `shared/ui/AppDialog/*`; `DialogFrame` só em `shared/ui/AppDialog`; todos os ~26 estados fotografados têm rodapé navy com Cerrar/Cancelar |
| 3 | Todo diálogo com mutação passa `busy` e a trava vale | PASS | recenseamento dos 28 consumidores fora de `shared/ui`: os que mutam têm `busy`/`pending`/`closeBlocked`; `MoveConfirmDialog` só avança de passo (a mutação é do `EnrollStudentForm`, que passa `busy`). No navegador (picker de redator, resposta atrasada 5 s): X ausente, Esc ignorado, saída `Cerrar` desabilitada, 7/7 botões de linha desabilitados; depois da resposta, Esc fecha |
| 4 | Passada visual nos dois temas e duas larguras, capturas em `visual/` | PASS (A, B, C, D corrigidos; E, F menores adiados) | 104 PNG no disco: 25 estados × 4 (2 temas × 2 larguras) + 2 estados só no tema claro × 2 larguras (ver lista e "pulados"); achados A–F abaixo |
| 5 | Contraste medido e registrado | PASS | tabela abaixo |
| 6 | Títulos de §6.6 nos três idiomas, chaves idênticas | PASS com 2 observações | 934 chaves em cada um dos três JSON, diferença simétrica vazia; `locales.titles.test.ts` verde; títulos vistos na tela: "Nueva cotización" (criar), "Cotización Scap 6 - R2" (editar), "Certificado LOT-2026-1000" (emissão, histórico e revogado), "¿Emitir el certificado?", "¿Revocar el certificado LOT-2026-1001?", "¿Reemitir el certificado?" (a tela do Reemitir bloqueado ainda diz "Reemitir certificado", ver F), "¿Designar instructor no idóneo?", "Designar instructor", "Agregar alumno", "Importar planilla", "Resultado académico". Observações: (a) `en` `operation.redator.designate` segue "Assign redator" (o botão que abre o picker, cujo título virou "Assign instructor"); (b) `certificate.batchConfirmTitle` é "Emitir en lote", não pergunta, embora o diálogo seja uma confirmação com seletor; a tabela de §6.6 não decide |
| 7 | A rule descreve o rodapé com mecanismo; a linha do `text` saiu | PASS | `.claude/rules/frontend-estilizacao.md` tem a seção "Diálogo" (linhas ~58–90: contrato `actions`, "`footer` não existe", mecanismos); a linha "Secundária de diálogo é `text`" não existe mais (grep vazio) |

## Itens adiados (receita da Task 9)

| # | Item | Veredito | Medida |
|---|---|---|---|
| 1 | Chip de severidade no navy, tema escuro | PASS | glifo sobre o chip 5,51 a 6,37; chip sobre o navy só 1,14 a 1,35 (silhueta fraca, o glifo é que carrega: 6,3 a 8,6 direto sobre o navy). Legível nas capturas |
| 2 | `mb-4` sobrando em banner | CONFIRMADO, cosmético | ramo bloqueado do Reemitir: folga inferior do corpo 40 px contra 24 px nos ramos carregando/erro (banner com `mb-4`, 16 px a mais). `ConfirmIssueDialog` e `BatchIssueDialog`: 40 px também (ver 5). `ImportDialog` com erro: não exercitado |
| 3 | "Reemitir certificado" cabe na coluna de ações do Histórico | PASS | a 1440 o botão (1346 a 1394) cabe na célula (1271 a 1415), sem estouro; a 390 a coluna vira menu "Más acciones" |
| 4 | Picker de redator em espera sem spinner | PASS com ressalva | o estado é perceptível (todos os "Designar" esmaecem, X some, "Cerrar" apaga) mas não há spinner nem marca de qual linha foi escolhida |
| 5 | `div aria-live` vazio do aviso de firma | CONFIRMADO, cosmético | com o aviso ausente, o `div` vazio (altura 0) cai num pai `space-y-4`/`mt-4` e soma 16 px: 40 px de folga sob o último campo, contra 24 px do padding. Vale para a emissão individual e em lote |
| 6 | Redator em `edit` a 390: `scrollWidth === innerWidth` | PASS (após a correção de A) | documento 390 = 390 e corpo do diálogo 371 = 371 (claro) / 369 = 369 (escuro); antes: corpo 420 > 371 |

## Achados (A, B e C corrigidos na rodada seguinte; D, E e F seguem como menores adiados)

- **A (CORRIGIDO). Redator e aluno em `edit` a 390 transbordam dentro do diálogo** (reabre a UI-07 por outra causa que o cabeçalho). Documento: `scrollWidth 390 = innerWidth 390`. Corpo do diálogo (`.p-dialog-content`, `overflow-x: auto`): `scrollWidth 420 > clientWidth 369`, com campos de 396 px de largura (e-mail e telefone cortados na borda, ver `redator-edit-*-390.png`). Causa medida: `<div class="grid gap-4 sm:grid-cols-2">` sem coluna base; a coluna implícita `auto` toma o min-content do campo de telefone (396 px) em vez de `minmax(0, 1fr)`. Arquivos: `features/identity/components/Redator/RedatorIdentityFields.tsx` (linhas 28 e 38) e `Student/StudentIdentifyFields.tsx:27`; nenhum dos dois foi tocado pela lane. Cliente em `edit` e os três `view` não transbordam. O brief da Task 9 manda reabrir a Task 3 nesse caso.
- **B (CORRIGIDO). Picker de redator a 390: botão "Designar" espremido.** O `<div>` da identidade não tem `min-w-0` e o botão não tem `shrink-0`; o botão encolhe a 66 a 99 px com conteúdo de 92 a 108 px (rótulo cortado, ver `picker-redator-*-390.png`). `RedatorPickerBody.tsx` não foi tocado pela lane.
- **C (CORRIGIDO). Erro velho vaza para a confirmação do inelegível.** Depois de um "designar" que falhou (422 simulado), abrir "Designar de todos modos" para outro redator mostra o erro antigo dentro da nova confirmação (`confirm-designar-no-idoneo-light-*.png`). O `designateError` não é limpo ao escolher outro redator.
- **D (CORRIGIDO na onda final). Rótulo longo no primário do `xs`.** "Designar de todos modos" não cabe ao lado de Cancelar na largura `xs` e o rodapé quebra em duas linhas a 1440 (`confirm-designar-no-idoneo-light-1440.png`). Ver "Onda final" abaixo.
- **E. Cabeçalho do `CrudDialog` e do wizard.** A primeira `FormSection` do corpo fica a ~8 px do cabeçalho navy no redator em `view`/`edit` (os outros corpos têm ~24 px); "Paso N de 2" encosta no ícone de maximizar no wizard a 1440. Observação visual, sem medida.
- **F. Ramo carregando/erro/bloqueado do Reemitir** usa o título "Reemitir certificado" (ação com formulário) e só a confirmação usa "¿Reemitir el certificado?"; coerente com §6.6, registrado porque o título muda dentro do mesmo diálogo.

## Contraste (WCAG, medido por `getComputedStyle` + canvas, cor efetiva sobre o fundo efetivo)

Cabeçalho e rodapé navy: `#0f2b3d` nos dois temas (a grafia única da M2: o branco do título, do X, do maximizar e dos
rótulos é `#ffffff`, 14,65:1).

| Elemento | Claro | Escuro |
|---|---|---|
| Título, X, maximizar sobre o navy | 14,65 | 14,65 |
| "Paso N de 2" e dica do rodapé (`#90a1b9`) sobre o navy | 5,57 | 5,57 |
| Cancelar (branco sobre navy + 10% branco) | ~10,85 | ~10,85 |
| Primário (branco sobre gradiente `#1b78a6` a `#155d82`) | 4,90 a 7,19 | 4,90 a 7,19 |
| Ícone `confirm` sobre o chip | 5,72 (`#136c34` / `#def6e7`) | 5,70 (`#4cd07d` / `#1f4040`) |
| Ícone `warning` sobre o chip | 5,18 (`#816204` / `#fcf4da`) | 6,37 (`#eec137` / `#3d3e33`) |
| Ícone `danger` sobre o chip | 5,24 (`#b32b23` / `#ffe2e0`) | 5,51 (`#ff8780` / `#402c3a`) |
| Chip sobre o navy (distinguível) | 12,87 / 13,32 / 12,01 | 1,30 / 1,35 / 1,14 |
| Primário `warning` (ink `#5e4803` sobre `#eab308` / `#eec137`) | 4,55 | 5,12 |
| Primário `danger` (ink `#661814` sobre `#ff8780` / `#450a0a` sobre `#f87171`) | 5,29 | 5,84 |

Critério: ícone sobre chip ≥ 3:1 (passa nas seis medidas, mínimo 5,18); título e ícones do header ≥ 4,5:1 / 3:1
(passa, 14,65). Única cor nova: o chip. No escuro o chip tem pouca luminância sobre o navy (1,14 a 1,35); passa o
critério do ícone, que é o que a spec mede.

## Capturas

27 estados, 104 PNG no disco (25 estados × 4 + 2 × 2): `redator-view`, `redator-edit`, `matricular-sm`,
`resultado-academico-sm`, `import-paso1-subir`, `import-paso2-triaje`, `import-paso3-resultado`,
`picker-redator`, `picker-redator-designando-busy`, `quote-wizard-paso1`, `quote-wizard-paso2`,
`confirm-aprobar-cotizacion` (confirm), `confirm-archivar-presupuesto` (warning), `confirm-eliminar-cotizacion`
(danger), `confirm-emitir-certificado`, `confirm-revocar-certificado`, `certificado-visualizador-emision`,
`certificado-visualizador-historial`, `certificado-visualizador-revogado`, `preview-archivo-pdf`,
`preview-archivo-sin-preview`, `reemitir-bloqueado`.

Só tema claro (evidência de achado, não item de §7.4): `confirm-emitir-certificado-sin-aviso` (item 5),
`historial-tabla-acciones` (item 3). `confirm-designar-no-idoneo` e `picker-redator-erro-dentro` passaram a ter os dois
temas na rodada de correção; `aluno-edit` é novo. Os PNG não vão para o git (só ficam no disco).

Pulados por duplicata: confirmação de rechazar cotização e de quitar matrícula (mesma severidade e moldura de
eliminar/danger), confirmação do lote (mesma moldura da individual, só medida), ramos carregando e erro do Reemitir
(só medida, ver item 2).

## Como os estados foram alcançados

- Banco semeado (OperationDemoSeeder) não tinha certificado, cotação pendente nem redator em turma sem instrutor;
  criei pela UI, no banco de dev: cotação `Scap 6 - R2` (pendente, 90 UF), certificados `LOT-2026-1000` (vigente) e
  `LOT-2026-1001` (revogado, motivo de teste), e 4 alunos de teste importados na turma 4 (`Alumno Demo Light/Dark 1-2`,
  CSV de 4 linhas: 2 novos, 1 já matriculado, 1 RUT inválido). A turma 4 ficou com 14 de 10 contratados. Reseed limpa.
- Busy e erro dentro do picker: resposta do `POST /api/turmas/4/redatores/*` atrasada e respondida com 422
  RFC 7807 por `page.route` (nenhuma designação foi gravada).
- Reemitir bloqueado: `GET /api/certificates/emission-panel` reescrita com `emission_blocked = 'sin_redactor'`;
  carregando e erro por atraso e por 500 simulados.
- Pré-visualização sem preview: a resposta da ficha do redator foi reescrita (`.pdf` para `.docx`, mime do Word)
  por `page.route`; nenhum arquivo foi enviado. A pré-visualização de PDF é o REUF real do seed.
- "Aviso de firma ausente" sem aviso (item 5): `has_firma = true` forçado na resposta do painel de emissão.

## Correção de A, B e C (mesma passada, rodada seguinte)

Medido de novo no navegador, a 390, nos dois temas (`.p-dialog-content`: `scrollWidth` contra `clientWidth`; documento
`scrollWidth` contra `innerWidth` = 390 em todos):

| Diálogo em `edit` a 390 | Antes | Depois (claro / escuro) |
|---|---|---|
| Redator | 420 > 371 | 371 = 371 / 369 = 369 |
| Aluno | 420 > 371 | 371 = 371 / 369 = 369 |
| Usuário da equipe (Administración) | 420 > 371 | 371 = 371 / 369 = 369 |
| Matricular, passo dos dados (turma) | 420 > 371 | 371 = 371 |
| Cliente em `edit` | 369 = 369 | (não mexido) |

- **A.** Causa confirmada e corrigida: `grid ... sm:grid-cols-N` sem coluna base. Ganhou `grid-cols-1` em
  `RedatorIdentityFields` (2 grids), `StudentIdentifyFields`, `StaffIdentifyFields` (2 grids; o primeiro era
  `sm:grid-cols-1`, igualmente sem base), `EnrollStudentForm` e `RedatorCourseSelector` (3 grids de cartões de curso,
  que ainda empurravam 12 px no redator depois do primeiro ajuste). O telefone deixou de forçar min-content com a coluna
  `minmax(0, 1fr)`; nenhum `min-w-0` extra no item foi preciso. Procurados os irmãos: `ClientGeneralFields` e
  `ContactCard` (cliente em `edit`) já passavam e ficaram como estavam; `StaffUserDialog` (`sm:grid-cols-3`), `DataStep`,
  `CourseDialog`, `RegisterResultDialog` e `ImportRowEditor` não transbordaram nas capturas e não foram tocados.
- **B.** Picker a 390: identidade em `min-w-0` com invólucro `min-w-0 max-w-full` (o nome e o e-mail truncam com
  reticências) e botão com `shrink-0`. Botão "Designar": 139 px nas 7 linhas, `scrollWidth 137 = clientWidth 137`
  (antes 66 a 99 px com conteúdo de 92 a 108), borda direita 343 dentro da linha (356).
- **C.** `useRedatorPicker.pick` zera o erro da designação ao abrir a confirmação de outro redator. Na captura
  `confirm-designar-no-idoneo-*`, depois de uma falha simulada, a confirmação abre sem o alerta antigo.
- Recapturados (claro e escuro, 1440 e 390): `redator-edit`, `picker-redator`, `picker-redator-designando-busy`,
  `picker-redator-erro-dentro`, `confirm-designar-no-idoneo`; novo `aluno-edit`.
- Guardas: `src/shared/lib/dialogFormGrids.test.ts` (contrato da classe `grid-cols-1` nos cinco fontes),
  `RedatorDesignation.pickerLayout.test.tsx` (picker: `min-w-0`, `shrink-0`, e o erro que não vaza), ajuste em
  `useRedatorPicker.test.tsx`. O jsdom não mede layout, então a prova de largura é a medida acima.

## Onda final (achados I3 e I4 da revisão da branch)

**I4, rodapé do `xs` a 1440 (medido no navegador, es-CL/pt-BR/en).** Para cada primário de `ConfirmDialog` (todos são
`xs`, 448 px) troquei, no DOM do diálogo real aberto, o rótulo do Cancelar e do primário pelos de cada idioma e li a
altura do rodapé e quantas linhas de botões havia (`getBoundingClientRect().top` distintos). Foram 14 pares por idioma
(eliminar, quitar documento, quitar firma, confirmar emissão, revocar, descargar, confirmar conclusión, mover, quitar
matrícula, designar inelegível, aprobar, rechazar, archivar, e o Descartar com "Seguir editando"/"Continuar
editando"/"Keep editing").

| Antes (HEAD `0ce616ab`) | Rodapé |
|---|---|
| es-CL "Designar de todos modos" | 125 px, 2 linhas (quebra) |
| os outros 41 pares (3 idiomas), incluindo es-CL "Sí, mover y continuar", pt-BR "Sim, mover e continuar", pt-BR "Designar mesmo assim", en "Yes, move and continue" | 71 px, 1 linha |

Só um rótulo quebrava. Mudado: es-CL `operation.redator.confirmIneligibleAction` "Designar de todos modos" para "Designar
igualmente" (mesmo sentido, 71 px, 1 linha; testados também "Designar igual" e "Sí, designar", ambos 1 linha).
"Sí, mover y continuar" coube e ficou. pt-BR e en não mudaram. Depois: 42 de 42 pares em 71 px, 1 linha. O corpo do
diálogo ainda pergunta "¿Designar de todos modos?" (texto de corpo, não do botão; não foi tocado).

Recaptura: `confirm-designar-no-idoneo-{light,dark}-{1440,390}.png` com o diálogo real (Pedro Soto, turma 4): rodapé de 71 px,
uma linha, botões "Cancelar" e "Designar igualmente", nos dois temas; `scrollWidth 390 = innerWidth 390` a 390.

**I3, títulos de confirmação.** Quatro títulos que eram imperativo viraram pergunta nos três idiomas e entraram em
`locales.titles.test.ts` (`common.deleteFileTitle`, `operation.documents.removeTitle`,
`certificateSettings.removeTitle`, `certificate.batchConfirmTitle`). Recenseamento do resto no `final-fix-report.md`.
