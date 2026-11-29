# Rulings — bloco 69 (diálogos padronizados)

Decisões tomadas em nome do João durante o `/executar-bloco 69`, na ordem em que foram tomadas.
Cada linha diz a decisão, o motivo e o que custa desfazê-la se estiver errada. Fonte: o ledger
local da SDD (`.superpowers/sdd/plano/progress.md`).

## Modo de execução

- **Pipeline do Passo 5.1 não usado.** As 9 tasks rodaram em série, inclusive o par 4 e 5 do grupo
  G1. O desvio declarado do harness não se aplicou. Custo se errado: nenhum, só tempo de parede.
- **Task 9 (passada visual) foi delegada a um `implementador-integracao` com playwright-cli, e não
  feita na sessão principal como o Handoff do plano diz.** Motivo: poupar contexto do controlador.
  A saída é a mesma. Custo se errado: nenhum.

## Por task

- **Task 7 pôde tocar o chamador de `certificate.revokeTitle`** (`RevokeDialog.tsx` passa
  `{code: certificate.codigo}`). A spec manda que o título leve o código. Custo se errado: um
  arquivo fora dos `Files:` da task.
- **Task 2 alterou `frontend/tests/button-roles.test.ts` e `tone-ink.test.ts`**, que estão fora dos
  `Files:`. É consequência direta da M2: o contrato CSS afirmava a tinta antiga. Custo se errado:
  reverter 2 testes.
- **`--navy-ink: #ffffff` vive no bloco navy compartilhado** (diálogo e `.lotus-navy` do shell). A
  medição mostra que só o diálogo consome essa variável. Custo se errado: a tinta do shell muda de
  oklch 86,9% para branco na sidebar e no topo.
- **Task 3 pôs `key={primary.type ?? 'button'}` no `DialogFooter`.** O plano previa essa saída, e o
  teste "Editar não envia" decide. Custo se errado: o botão remonta a cada troca de `type`.
- **A pré-visualização de arquivo usa saída "Cerrar" explícita**, apesar de ter primário
  (Descargar), quando o padrão seria Cancelar. O teste do plano pede Cerrar. Custo se errado: o
  rótulo.
- **`MoveConfirmDialog` ficou sem `busy`.** `confirmMove`/`cancelMove` só mexem em estado local
  (`useEnrollStudentFlow.ts:66-73`) e não há requisição para travar. Custo se errado: nenhum.
- **Ícone `userAdd` no lugar de `userPlus`, que não existe**, e "Corregir filas" usa `edit`.
  `iconSemantics.test.ts` foi atualizado. Custo se errado: o ícone.
- **Os testes de rodapé do `ImportDialog` foram para `ImportDialog.footer.test.tsx`** por causa do
  `max-lines` 150. Custo: um arquivo a mais.
- **Task 5 alterou testes vizinhos** por mudança de assinatura do hook e criou
  `RedatorDesignation.pickerInelegivel.test.tsx` por causa do `max-lines`. Custo: nenhum.
- **Picker de redator:** o banner do picker fica nulo enquanto a confirmação de inelegível está
  aberta, para haver um alerta só. O erro de designar é zerado ao fechar, ao cancelar e ao trocar
  de escolha. Custo se errado: o erro some ao reabrir.
- **Picker em `busy` não tem spinner.** Não há primário; o sinal é o X sumir e Cerrar e Designar
  ficarem apagados. A passada visual confirmou que a espera é perceptível. Custo se errado:
  feedback de espera fraco.
- **en `certificate.dialogTitle` = "Certificate {{code}}"**, e não o literal "Certificado" do
  plano. O exemplo do plano estava em es/pt, e o en traduz as palavras. Custo se errado: uma linha
  em `en.json`.
- **Os comentários que citavam `IssuedDialog`/`CertificateViewDialog` foram renomeados na Task 8**,
  não na 6. Custo: comentário obsoleto entre as duas tasks.
- **O `detail` cru do erro aparece nos dois caminhos do visualizador único** (Emissão e Histórico).
  O backend troca o `detail` de um 500 sem `PublicDetail` por texto genérico
  (`ProblemDetails.php:88`). Enquanto carrega, o título é "Certificado", sem código. Custo se
  errado: um `detail` técnico visível na Emissão.
- **A região `aria-live` continua sempre montada em volta do aviso de firma do redator.** O
  comportamento anterior era deliberado (docblock), o aviso tem peso legal e o plano não mandava
  tirar. Custo se errado: um `div` a mais, que soma 16 px sob o último campo.
- **`copy.test.ts` ganhou uma exceção por chave** para en `operation.redator.pickerTitle` e
  `confirmIneligibleTitle` ("instructor"), como manda a spec §6.6. Custo se errado: reverter a
  exceção e 2 valores.

## Passada visual e correções que ela abriu

- **A causa do UI-07 não era o cabeçalho.** Redator, aluno, usuário staff, matrícula e
  `RedatorCourseSelector` em `edit` transbordavam a 390 dentro do diálogo. O motivo era o
  `grid gap-4 sm:grid-cols-N` sem coluna base, porque a coluna implícita pega o min-content do campo
  (396 px). A correção foi `grid-cols-1`. A premissa da spec, de que os grids já viravam uma coluna
  abaixo de `sm`, estava errada, e a spec §6 autoriza corrigir a causa real. Custo se errado:
  classes Tailwind em 5 arquivos fora dos `Files:` de qualquer task.
- **O erro de um designar que falhou não vaza mais para a confirmação de outro redator**
  (`designate.reset()` ao trocar de escolha). Isso quebrava a D14. Custo se errado: nenhum.
- **O botão Designar do picker cabe a 390 com `shrink-0`, e nome e email do redator ficam truncados
  com reticências.** Custo se errado: nome longo cortado no picker estreito, recuperável pelo
  `IdentityCell` focável. Opção: botão só com ícone a 390.
- **(Decisão do João, 2026-11-29) Os PNG da passada visual ficam fora do git.** O commit `afe044db`
  foi reescrito como `913906ab`, sem `visual/*.png`. O `.gitignore` passou a ignorar
  `docs/superpowers/blocos/*/visual/*.png` em todos os blocos, generalizando a linha do bloco 68. O
  backup local está em `refs/backup/69-afe044db`. As capturas ficam só no disco da lane.

## Revisão final da branch

- **Upload de foto trava o diálogo sem girar o Guardar.** O primário de `actions` ganhou
  `loading?` opcional, e o `CrudDialog` passa `loading: pending`. Em `closeBlocked` sem `pending`,
  a saída trava e o Guardar fica desabilitado, mas sem spinner. Isso preserva o invariante de
  `useCrudFormWithPhoto.ts:25-27` sem contrariar a spec ("`closeBlocked` e `pending` viram
  `busy`"). Custo se errado: uma prop opcional a mais na API do `AppDialog`.
- **"Pergunta em toda confirmação" (D5) vale além da lista do plano.** Viraram pergunta nos três
  locales `common.deleteFileTitle`, `operation.documents.removeTitle`,
  `certificateSettings.removeTitle` e `certificate.batchConfirmTitle`. Custo se errado: textos de
  título.
- **O rótulo que quebrava o rodapé `xs` a 1440 foi encurtado, sem mexer no tamanho nem na
  quebra.** O es-CL "Designar de todos modos" virou "Designar igualmente". Foram medidos 42
  rótulos, e só esse quebrava. Custo se errado: a copy de um botão.
- **Seis minors da revisão final foram corrigidos na mesma onda:** `content` saiu do tipo do
  `AppDialog`; o título da cotação sem código mostra "—"; o link apagado não chama `onClick`; houve
  correções na rule; um docblock foi reescrito; a contagem de PNG foi acertada. A triagem "pode
  ficar" do revisor foi aceita para os demais minors. Custo: nenhum.

## Para o João decidir

- **O chip de severidade quase some no tema escuro:** contraste de 1,14 a 1,35 sobre o navy. O
  glifo dentro dele passa (5,5 a 6,4) e carrega a severidade, por isso ficou. A spec §6.2 pede
  "chip distinguível do navy". Custo se errado: ajustar o fundo do chip no tema escuro.
- **Espaço curto no topo do `CrudDialog` (achado E):** a primeira `FormSection` fica a ~8 px do
  header navy, contra ~24 px nos outros corpos, e o "Paso N de 2" encosta no maximizar a 1440. É
  cosmético e ainda não tem destino (pendência ou ficha).
- **O `mb-4` embutido nos banners soma 16 px** em corpos com `space-y`: `ReissueDialog` bloqueado,
  `ConfirmIssue`, `BatchIssue` e `CourseDialog`. É cosmético e é dívida do banner.
- **O vocabulário en mistura "instructor" (títulos) e "redator"** (botão designate, helpNote). A
  spec só mandou trocar os títulos.
- **Grids `sm:grid-cols-N` sem coluna base, medidos sem transbordo e sem guarda automática:**
  `RoleDialog`, `CourseDialog`, `ClientGeneralFields`, `ContactCard`, `ImportRowEditor`,
  `StaffUserDialog`, `AddressFields`. O `dialogFormGrids.test.ts` só guarda uma lista fechada de 5.
- **O rodapé `xs` não tem guarda automática contra rótulo longo**, porque o jsdom não mede layout.
- **O corpo da confirmação de inelegível ainda pergunta "¿Designar de todos modos?"**, mas o botão
  agora diz "Designar igualmente": dois vocabulários no mesmo diálogo, sem impacto funcional.
- **Dados de teste ficaram no banco local da lane:** a cotação "Scap 6 - R2", os certificados
  LOT-2026-1000 e 1001, e 4 alunos na turma 4. Um reseed limpa.
