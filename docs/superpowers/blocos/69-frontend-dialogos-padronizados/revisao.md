# 69 — Revisão

## Em aberto

## Rodada 1 — `d484f6a6..e9c67cbc` — 2026-11-29 · Lente 1: opus (codex indisponível — model_not_found gpt-5.5/gpt-5.4) · Lente 2: sonnet

Classificação: alto risco (diálogos de emissão, reemissão, revogação e visualização de certificado).
A lente Codex falhou duas vezes com `model_not_found` (`gpt-5.5`, fixado em `~/.codex/config.toml`,
e `gpt-5.4`, ambos fora do catálogo da conta ChatGPT); a rodada seguiu com a lente 1 única.

A lente 1 conferiu no HEAD: `pnpm lint` e `tsc -b` verdes, `pnpm test` com 333 arquivos e 2910
testes verdes, e a catraca `DIALOG_FRAME_PATTERN` reprovando as quatro formas de import do
`DialogFrame`. Sem import de PrimeReact nem de outra feature fora de `shared/ui`.

| # | Severidade | Achado | Veredito | Evidência | Situação |
|---|---|---|---|---|---|
| Q-1 | Menor | Docblocks contradizem o código: `CrudDialog` diz que Salvar não é coberto por `closeBlocked` (mas `busy` inclui `closeBlocked` e o footer apaga o primário em `busy`); `AppDialog` fala em três tamanhos (são quatro, com `xs`) e em `ConfirmDialog` montando `DialogFrame` (só o `AppDialog` monta) | CONFIRMED | `frontend/src/shared/ui/CrudDialog/CrudDialog.tsx:72-75,154`; `frontend/src/shared/ui/AppDialog/DialogFooter.tsx:142`; `frontend/src/shared/ui/AppDialog/AppDialog.tsx:25-29,37` | registrado; não bloqueia |
| Q-2 | Menor | `primary.loading ?? busy` deixa `actions.primary.loading: true` com `busy` falso desenhar spinner com X, Esc e saída abertos — o tipo aceita o caso que a D11/§6.1 e a rule dizem não existir; nenhum consumidor usa errado hoje | CONFIRMED | `frontend/src/shared/ui/AppDialog/DialogFooter.tsx:30,127,143` | registrado; não bloqueia |
| Q-3 | Menor | `dialogFormGrids.test.ts` mora em `shared/lib`, lê cinco fontes de `features/` por `import.meta.glob` com caminhos literais e roda `describe.each` sem conferir a contagem: arquivo renomeado some da catraca sem teste vermelho; e `shared/` lendo `features/` inverte o ADR-05 em espírito | CONFIRMED | `frontend/src/shared/lib/dialogFormGrids.test.ts:13-24` | registrado; não bloqueia |
| Q-4 | Menor | Chaves i18n em dois papéis: `certificate.reissue` virou "Reemitir certificado" para titular o `ReissueDialog` e mudou junto o rótulo da ação de linha do Historial; `CertificateDialog` usa `certificate.colCertificate` (cabeçalho de coluna) como título enquanto carrega | CONFIRMED | `frontend/src/features/certification/components/Historial/HistorialRowActions.tsx:41`; `.../Historial/ReissueDialog.tsx:42,50,63`; `frontend/src/features/certification/components/CertificateDialog.tsx:58` | registrado; não bloqueia |

Placar: Crítico: 0 confirmados, 0 plausíveis, 0 refutados · Importante: 0 confirmados, 0 plausíveis, 0 refutados · Menor: 4 confirmados, 0 plausíveis, 0 refutados
