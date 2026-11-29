# Pendências — índice

> Divergências e dívidas **já registradas**. A skill `auditar-docs` lê esta pasta e **não reporta
> nada daqui como achado novo**. Toda pendência tem gatilho — pendência sem prazo vira mentira
> permanente (lição 13). Revisada a cada `/finalizar-bloco`.
>
> Isto NÃO é backlog de produto — item de código/feature vai para `docs/superpowers/backlog.md`.
> Aqui mora só o que faz um doc ou um mecanismo divergir da realidade.

| Arquivo | O que tem |
|---|---|
| [`abertas.md`](./abertas.md) | Ficha completa de cada pendência viva — diagnóstico, por que ficou aberta e gatilho |
| [`encerradas.md`](./encerradas.md) | Fechadas, mantidas **1 sprint** para rastro e depois removidas |

## Como ler

A ficha é a fonte; esta tabela é só o mapa. A coluna **Bloco** diz em que bloco da fila do
`backlog.md` a pendência foi agrupada — agrupar não promove nem autoriza nada, só declara com quem
ela sai barata. Na consolidação de **2026-08-22**, pendências que dependiam de decisão do João
ganharam bloco quando o novo backlog resolve essa decisão no brainstorming do próprio bloco; a
coluna Gatilho preserva a condição. `—` significa que ela segue **fora** de bloco: depende de
decisão isolada do João ou da Lotus (tabela "Decisões não promovíveis" do backlog).

## Abertas (35)

### Agrupadas em bloco de execução

| ID | Pendência | Bloco | Gatilho |
|---|---|---|---|
| P-86 | O dump pré-deploy do `deploy.sh` nunca rodou num deploy real: não havia release com migration nova quando o item 12 executou (DoD 6, metade); o `cicd-host-alinhado-ao-sha` (item 31) fechou em 2026-09-26 sem pagar o gatilho | 56 | primeiro release corporativo com migration: `inicio` com `dump` preenchido, objeto no S3, `verificar-backup.sh` aprovando; revisar 2026-10-31 |
| P-90 | O gate `/up` do `deploy.sh` faz um `curl` só depois de o nginx ficar `healthy`; num deploy que recria o `app` e não o nginx, ele bate antes do php-fpm novo escutar e o botão sai 502 (botão 2 do item 32) | 56 | próximo commit em `deploy/bin/deploy.sh`, ou o próximo botão com `erro: /up respondeu 502`; **disparado em 2026-10-27 (item 42), não pago**; revisar 2026-10-31 |
| P-44 | Onze usuários de sonda de gates antigos vivem no banco de dev — 2 aparecem no dashboard | `go-live-confiabilidade-e-recuperacao` | bloco que puder reseedar o dev; revisar 2026-10-31 |
| P-95 | Doze pontas do harness que o item 35 deixou sem correção: seis Menores da revisão (Q-7, Q-8, Q-10 a Q-13) e seis do `rulings.md` (`context_required`/`closing` sem command, `lotus-ui-review` lendo o `state.md`, fluxo antigo no `backlog.md`, semente do `lane.sh` fora da invariante 6, catraca sem prompts nem `subagent_type`, `blocked` da rota codex sem artefato) | 57 | cada linha corrigida ou com veredito escrito; dispara no bloco que tocar `.claude/commands/`, `lane.sh`, `commands.tests.sh` ou `state.md` — **disparado em 2026-10-04 (item 36), não pago**; revisar 2026-10-31 |
| P-96 | `AGENTS.md` e `INSTRUÇÕES-DO-PROJETO.md` listam quatro das seis rules (faltam `backend-lang` e `frontend-estilizacao`), e o `estrutura-monolito.md` não cita o `shared/ui/Timestamp/` | 58 | os três docs acompanharem; dispara no bloco que tocar qualquer um deles — **disparado em 2026-10-04 (item 36) e em 2026-10-21 (item 38), não pago**; revisar 2026-10-31 |
| P-97 | Doze divergências de coordenada e de mapa (dez da `auditar-docs` do item 33, duas da do item 42): linhas de `operacao-segredos.md` §1/§2/§3/§5 deslocadas, o plano do item 10 arquivado em `deploy/aws/README.md`, `Shared/Logging/` incompleta no `estrutura-monolito.md` e `clamav` fora do `CLAUDE.md` §6 | 58 | bloco que tocar `operacao-segredos.md`, `estrutura-monolito.md` ou `deploy/aws/README.md` por outro motivo; **disparado em 2026-10-21 (item 38) e em 2026-10-27 (item 42), não pago**; revisar 2026-10-31 |
| P-32 | Guarda da lição 13 confere path, não classe — o caso que a motivou passa verde | 57 | lição 13 reincidir por **classe**, ou decisão explícita do João; revisar 2026-10-31 |
| P-31 | O ponto 5 do ADR-16 está em `docs/adrs.md` e não no espelho do Drive | BD-15 | ponto 5 no `decisao-stack.md` do Drive; revisar 2026-10-31 (renovada no fechamento do item 35) |
| P-22 | H.1.3.1 existe duas vezes dentro da base Notion canônica | BD-15 | João apagar ou mesclar uma das cópias |
| P-110 | A rule `frontend-estilizacao.md` ainda descreve uma faixa de seção só (12px, tinta de corpo); o título de seção de formulário do item 46 (`formSectionTitleClass`, 13px, na marca) ficou só no `rulings.md` e em docblocks | 58 | bloco que tocar a rule, o `typography.ts` ou o `FormSection`/`SectionLabel`; revisar 2026-11-15; **disparado em 2026-11-23 (item 60 acrescentou a linha `<RecordCode>` à rule; item 68 acrescentou à rule a seção de ícone e os papéis de botão), não pago** |
| P-113 | O `COL.rut` dá cerca de 110 a 123 px, menos que os 133 px do RUT em mono, nas tabelas de alunos e de clientes | — | bloco que tocar `studentColumns.ts` ou `clientColumns.ts`; revisar 2026-11-16 |
| P-114 | Cotação `pending` ou `rejected` com turma não arquivada: o `QuoteLifecycle` a trata como sem turma; saber se o dado legado existe exige leitura em produção | — | o João rodar a consulta só-leitura da ficha, ou bloco que tocar `QuoteLifecycle`; revisar 2026-11-17 |
| P-115 | Três Menores da revisão do 50: audit `restored` fantasma na corrida `RestoreQuoteAction` × cascata, mensagens `approved_cannot_delete` que mandam "recuse antes", catraca de lock em lista fixa de 3 arquivos | — | bloco que tocar `RestoreQuoteAction`, `RestoreBudgetAction`, `QuoteLifecycle` ou o `BudgetQuoteLockTest`; revisar 2026-11-17 |
| P-116 | "Turma:" ao lado de "class"/"clase" nas telas en e es-CL, campos travados do wizard sem explicação e o aceite do "redator" no texto em inglês (herdado da P-104) | — | o João decidir cada linha, ou bloco que tocar a tag `Turma:` ou o `QuoteWizard`; revisar 2026-11-17 |
| P-117 | Três Menores da revisão do 51 (motivo falso da isenção de `CourseModuleData`, catraca cega a coleção declarada só por docblock, texto da rule "SEM default" contradizendo a catraca) e o débito `CourseModuleData::$theory_hours`/`$practice_hours = 0` | — | bloco que tocar o `InputDataDefaultsTest`, `CourseModuleData`/`UpdateCourseAction` ou a `generated-types.md`; revisar 2026-11-17 |
| P-118 | Ordem cota de upload × permissão (429 antes do 403 nas 7 rotas `throttle:upload`), `DetectorDeAcessoSuspeito` ainda com `where('type', 'admin')` e o aviso de que lane viva quebra as catracas novas do 55 | — | bloco que tocar `appendToMiddlewarePriority`/`bootstrap/app.php`, as rotas `throttle:upload` ou `DetectorDeAcessoSuspeito`; revisar 2026-11-17 |
| P-119 | Falha intermitente sem nome na suíte PHP: 1 vermelha em 16 rodadas no HEAD do fechamento do 59, nome perdido por `tail` | — | a próxima rodada vermelha com `1 failed` num HEAD que depois passa: dar nome, causa e correção; revisar 2026-11-27 |
| P-121 | Sobras do bloco 66 sem ficha: tabelas `table-fixed` sem largura mínima (Historial a 1024, Operación a 1280), `EvaluacionesCard` em `h2` depois de `h3`, textos curtos do rail, ícones de linha em celeste (pedido adiado), `reload`/`reloadQuotes` sem `retryFor`, três Menores da revisão final e Q-3/Q-4 da UF | — | o João decidir cada linha, ou bloco que tocar `COL.*`, `nav.short.*`, `useHistorial.ts`, `RankingsPanel` ou o `EvaluacionesCard`; revisar 2026-12-11; **disparado em 2026-11-28 (item 68 tocou o `EvaluacionesCard` e não pagou a hierarquia de títulos), não pago** |
| P-122 | Dois avisos de React em toda página com abas, em dev: `prevButton` e `nextButton` espalhados na `div` do `TabView` do PrimeReact 10.9.8 (UI-06 da passada do 68) | — | o João escolher entre `pnpm patch` do PrimeReact e esconder as setas do Prime por CSS, ou bloco que tocar o `AppTabView`; revisar 2026-12-12 |
| P-83 | Sete decisões de política dos guardas (allowlist da `main` para `.github/`/`.githooks/`/`.codex/`/`.superpowers/`, `merge --ff-only`, o `docker/probe.env` real, os três caminhos do `stop-verify`, o motivo que ensina a alargar a allowlist, `git commit` sem `-m`) ficaram só no ledger, que é **gitignorado** | 57 | João decidir cada linha — a favor ou contra — e a decisão virar commit; revisar 2026-10-31 |
| P-57 | O `artisan test` do `CLAUDE.md` §6 fatala por memória em worktree cuja imagem `app` é anterior ao `memory-cli.ini` | 58 | §6 mandar construir a imagem em worktree nova; revisar 2026-10-31 |
| P-52 | `invitation_tokens` existe desde 2026-08-18 e não tem ficha de colunas no `der-fisico.md` | 58 | João apontar o bloco que a documenta, ou bloco que tocar `invitation_tokens`; revisar 2026-10-31 |
| P-53 | A auditoria do fechamento do BD-15 mediu 12 divergências de doc que nenhum bloco tinha no escopo — `Certification` e `Dashboard` na frente | 58 | bloco que tocar `estrutura-monolito.md` ou `backend-ddd.md` por outro motivo — **disparado em 2026-09-04, 2026-09-25 e 2026-10-04, não pago**; revisar 2026-10-31; a linha "transporte de e-mail sem ADR" foi paga pelo item 33 (ADR-23) |
| P-54 | Os testes da migration de permissões de feedback não cobrem o filtro `guard_name` nem o `forgetCachedPermissions()` (achado Q-4) | 55 | próximo bloco que escrever migration de permissão e puder absorver as duas assertivas; revisar 2026-10-31 |

> `BD-15` = `BD-15-docs-guardrails-e-sincronizacao`, item 14 da fila.
>
> **Em 2026-11-02 o João agrupou em blocos as pendências que nenhum bloco hospedava** (itens 48 a 58
> do `backlog.md`, junto com a revisão de arquitetura `audits/2026-11-02-arquitetura-backend.html`).
> Treze fichas saíram de "Travadas" e vieram para esta tabela, entre elas a P-74, cuja decisão
> entra no brainstorming do 49. A P-31, a P-22 e a P-44 ficam onde estavam. Agrupar não promove nem
> autoriza nada, e o gatilho de cada ficha continua valendo.
>
> **O item 49 (`frontend-acessibilidade-e-respiro`) fechou em 2026-11-02 a P-74, a P-101, a P-105, a
> P-108 e a P-109**, todas pelo próprio mecanismo ou gatilho, com a medida no `prova.md` do bloco. Abriu
> a **P-113**: o `COL.rut` das tabelas de alunos e de clientes entrega menos que o RUT em mono pede, e o
> bloco só corrigiu as duas tabelas de matrícula.
>
> **O item 47 (`frontend-ajustes-de-interface-lote-2`) fechou em 2026-11-02 a P-106 e a P-111**, e
> disparou sem pagar o gatilho da **P-107** (tocou o `UploadFileAction`, mas o atributo `file` segue
> sem tradução); a ficha registra o disparo. Não abriu ficha nova: os dois achados fora do escopo da
> prova (a rolagem de 14 px do diálogo do redator a 390 e o "Not uploaded" duplicado no Perfil)
> ficaram no `rulings.md` e no `prova.md` do bloco.
>
> **O item 43 (`frontend-dialogos-proporcionais-e-tipo-de-documento`) fechou em 2026-10-29 a P-94**, pela medição do `smoke.md`, e abriu a **P-105** a **P-109** na execução: a tinta `danger` do tema escuro sobre o `AppTag`, a lixeira de documento sem confirmação, o 422 de upload em "campo file", o RUT do cliente sob o botão de cotação em 1024 e o paginador em inglês. Quatro Menores da revisão (Q-1, Q-2, Q-4 e a Q-3, já corrigida na spec) ficaram só no `revisao.md`.
>
> **O item 35 (`harness-commands-de-bloco`) fechou em 2026-10-03 a P-84 e a P-92**, as duas que
> hospedava: a P-84 pela seção HARNESS do `estrutura-monolito.md`, e a P-92 pela invariante 10
> reescrita (a lane tira do `backlog.md` a própria ficha e os `D-*` pagos), exercida no próprio
> fechamento. Abriu a **P-95** (as doze pontas do harness que o bloco deixou registradas, entre
> Menores da revisão e o "para o fechamento" do `rulings.md`) e a **P-96** (três divergências que a
> `auditar-docs` do fechamento achou fora do escopo dele). A **P-31** estava vencida desde
> 2026-09-30, e o João a renovou para 2026-10-31. A **P-77** saiu do rastro.
>
> **O item 23 (`frontend-tabelas-reserva-e-rolagem`) fechou em 2026-09-28 e abriu a P-94.** A
> remedição do fechamento achou o diálogo do Alumno rolando 3px em 1024 quando a tabela tem linha.
> O João decidiu fechar e registrar. O bloco pagou a `D-65`, que é débito do `backlog.md` e não
> ficha desta pasta, e não encerrou pendência nenhuma.
>
> **O item 32 (`infra-producao-dns-e-tls`) fechou em 2026-09-27 a P-77**, pelo gatilho pago e
> reprovado de fora no fechamento: `app.lotusotec.cl` resolve o EIP, sem AAAA, e o §11 do runbook
> rodou inteiro. Abriu a **P-89** na execução (o QR num PDF de produção) e, no fechamento, a
> **P-90** e a **P-91**, os dois achados de passagem do audit que o review deixou para cá. Tirou do
> rastro a **P-55**, a **P-87** e a **P-88**, que o item 16 deixou para a `lane-b`. Depois do merge
> (PR #118) nasceu a **P-92**: a ficha 32 não tinha como sair do `backlog.md`, e fica com o item 35.
>
> **O item 16 (`frontend-revisao-ui-por-modulo`) fechou em 2026-09-27 com a fatia 3** e não abriu
> nem fechou pendência: os achados que não couberam no bloco viraram débito `D-71` e `D-72` no
> `backlog.md`, e a `P-16`, a `P-10`, a `P-74` e a `P-44` apareceram nas runs como **conhecidas**,
> sem virar achado novo. A **P-87** e a **P-88**, em rastro, são da `lane-b` e ficam para o
> fechamento dela — a `lane-c` escreve só as fichas que ela abre ou fecha.
>
> **O item 29 (`backend-config-e-conteudo-de-documento`) fechou em 2026-09-25 as três fichas que
> hospedava:** a **P-59** e a **P-79** por mecanismo (`FusoDoNegocio` + catraca; chave própria do QR,
> obrigatória e https em produção) e a **P-75** por veredito escrito. As três estão em
> [`encerradas.md`](./encerradas.md). Ele abriu a **P-85** (achado de passagem do review, promovido a
> ficha por decisão do João) e disparou **pela segunda vez sem pagar** o gatilho da **P-53** — tocou
> `backend-ddd.md` por outro motivo e não reconciliou as 12 divergências; a ficha registra o disparo.
> A **P-77** foi emendada: o §11 do runbook tem agora **seis** campos, e sem o registro A a produção
> também recusa certificado.
>
> **A `P-58` fechou em 2026-09-04, no `frontend-arrumacao-de-testes` (item 27)**, por mecanismo: o
> `compose-dev.test.ts` passou a afastar os `.env*` das **duas** raízes que o `vite.config.ts` lê, e
> o gate deixou de depender do disco de quem roda — provado com `frontend/.env` posto e retirado. A
> ficha está em [`encerradas.md`](./encerradas.md). **Nenhum dos dois blocos de 2026-09-04 abriu
> pendência nova.**
>
> **As oito fichas que estavam em rastro saíram nos dois fechamentos de 2026-09-04** — as cinco do
> `frontend-dividas-de-mecanismo` (item 25: `P-68`, `P-69`, `P-70`, `P-30`, `P-42`) no fechamento do
> item 27, e as três do `backend-envelope-de-erro-e-recusa-de-dominio` (item 26: `P-71`, `P-72` e a
> metade de comportamento da `P-60`) no do item 22, que é o primeiro fechamento da `lane-a` desde
> então. Cumpriram a sprint de rastro; o durável está nos commits e em
> [`../historico/progress.md`](../historico/progress.md). As bordas que elas deixaram continuam
> vivas e nomeadas nas tabelas desta página: a **P-74** (contraste por estado), a **P-75** e a
> **P-76** (as duas do item 26) e a **P-44** (a metade de dado de dev da `P-60`).
>
> **O item 22 (`dominio-decisoes-de-rbac-e-semantica`) fechou em 2026-09-04 sem abrir nem encerrar
> ficha desta pasta** — o que ele fechou foram quatro fichas de **decisão** do `backlog.md`
> (`D-09`, `D-10`, `D-11` e `D-16`), que não moram aqui. Ele disparou o gatilho de **duas** fichas
> vivas sem pagá-las, por decisão do João no gate: a **P-51** (tocou `UpdateClientAction` e
> `ClientData`, casa do campo 2) e a **P-53** (tocou `.claude/rules/backend-ddd.md` por outro
> motivo). As duas fichas registram o disparo; o gatilho **não se desarma** por isso.

### Travadas em decisão — não entram em bloco

| ID | Pendência | Quem decide | Gatilho |
|---|---|---|---|
| P-08 | RF-CUR-04 promete Manual por curso; implementado é Blade única | Lotus | contratante pedir manual personalizado por curso |
| P-10 | Coluna CLIENTE da tabela de alunos foi omitida | Lotus | Lotus pedir alunos de múltiplos clientes na mesma turma |
| P-13 | Figma mostra código próprio de turma; implementado renderiza `quote_code` | Lotus | Lotus pedir identificador próprio de turma |
| P-16 | Figma põe `Alumnos` como primeira aba; implementado mantém `Redactores` | Lotus | Lotus pedir `Alumnos` como aba padrão |
| P-80 | A previsão de custo do mês é **35,74 USD** contra o teto de **30** da decisão D8, e o critério de resize da EC2 (`t4g.medium`, +9 USD/mês) está satisfeito — as duas decisões são a mesma conversa | João | decidir teto **e** resize juntos, com a decisão escrita na spec/ADR que a carrega; revisar 2026-10-31 |
| P-81 | A access key `AKIA3B7BDINPPYESZA6T` do usuário `lotus-infra`, que provisionou toda a Fase B, continua ativa — a produção não a usa (instance profile), mas é credencial de longa duração sem uso corrente | João | `aws iam list-access-keys --user-name lotus-infra` não devolver mais a chave; revisar 2026-10-31 |
| P-98 | Em produção o único admin ativo recebe o alerta D7 e o reset pelo Gmail pessoal do João (nenhuma caixa `@lotusotec.cl` com leitor), e `lotus@lotusotec.cl`, remetente e destino do feedback do SES, não existe no Workspace; a metade do redator saiu com o fim do sandbox (item 59) | João | a Lotus criar `lotus@` e entregar uma caixa `@lotusotec.cl` com leitor para o admin; antes do go-live (item 13); revisar 2026-12-07 |
| P-56 | O `XSRF-TOKEN` não é isolado entre árvores — a escrita da aba parada volta 419 (medido) | João | João escolher entre isolar por host ou aceitar a receita de perfil por árvore; revisar 2026-10-31 |
| P-62 | A `main` dos dois repositórios não tem branch protection — plano free recusa a API; a régua é compensada em três camadas. Desde o item 12, a mesma raiz deixa o botão de promoção sem Environment | João | orçamento para GitHub Team (ou decisão de abrir o repositório); revisar 2026-10-31 |
| P-64 | A revisão do `RNF-SEC-05` está no ADR-21 mas ainda não foi replicada no Drive (fonte canônica) | João | Drive continuar dizendo "Micro-serviço em nuvem" enquanto o ADR-21 já revisou o requisito; revisar 2026-10-31 |
| P-65 | `RNF-SEC-03`/`RNF-SEC-07` ganharam decisão (D6/D7/D8) sem ganhar ADR, ao contrário do `RNF-SEC-05` (ADR-21) — mais três lacunas medidas no escopo da D6 | João | João decidir se D6/D7/D8 merecem ADR próprio e se as três lacunas da D6 mudam as famílias; revisar 2026-10-31 |

## Encerradas (0)

**A P-120 saiu no fechamento do item 68 (2026-11-28)**, o primeiro depois do item 66, que a encerrou em 2026-11-27 pelo próprio gatilho: o `/planejar-bloco` do 66 deu destino aos dois itens (o `retryFor` do T8 e o `errorElement` das rotas-layout) e o bloco os pagou. O rastro durável está nos commits e na linha de entrega em [`../historico/progress.md`](../historico/progress.md). O item 66 abriu a **P-121** com as sobras da passada visual e da revisão. O item 68 abriu a **P-122** (o aviso de console de `prevButton`/`nextButton` no `AppTabView`) e disparou sem pagar os gatilhos da **P-110** (tocou a rule `frontend-estilizacao.md`) e da **P-121** (tocou o `EvaluacionesCard`); as fichas registram o disparo.

**A P-89 saiu no fechamento do item 66 (2026-11-27)**, o primeiro depois do item 63, que a encerrou em 2026-11-25: o QR do certificado LOT-2026-125, decodificado de um PDF de produção, leva a `https://lotusotec.cl/validar/<uuid>`. O rastro durável está nos commits e na linha de entrega em [`../historico/progress.md`](../historico/progress.md).

**A P-91 saiu no fechamento do item 62 (2026-11-25)**, o primeiro depois do item 61, que a encerrou em 2026-11-24: o item 55 já a tinha pago (`0b40be13`, com `UnauthenticatedWithoutAcceptTest`). O rastro durável está nos commits e na linha de entrega em [`../historico/progress.md`](../historico/progress.md).

**A P-51 saiu no fechamento do item 60 (2026-11-23)**, o primeiro depois do item 51, que a encerrou em 2026-11-03 pelo próprio gatilho (`InputDataDefaultsTest` virou a catraca). O rastro durável está nos commits e na linha de entrega em [`../historico/progress.md`](../historico/progress.md). O item 51 abriu a **P-117** (Menores da revisão e o débito de `CourseModuleData`) e disparou sem pagar os gatilhos da **P-53**, da **P-96** e da **P-97** (tocou `estrutura-monolito.md` e `backend-ddd.md` por outro motivo); as fichas registram o disparo.

**A P-85 e a P-102 saíram no fechamento do item 51 (2026-11-03)**, o primeiro depois do item 54, que as encerrou no mesmo dia: os três filtros de `start_date` do `AnalyticsQuery` passam por `DataSql::literal`, com a borda do último dia provada no sqlite, e o Cumplimiento e as pendências do admin dizem o que falta (redator, `local_aplicacao`). O rastro durável está nos commits e na linha de entrega em [`../historico/progress.md`](../historico/progress.md).

**A P-76 e a P-107 saíram no fechamento do item 54 (2026-11-03)**, o primeiro depois do item 52, que as encerrou no mesmo dia. O item 52 disparou sem pagar os gatilhos da **P-53**, da **P-96** e da **P-97**; as fichas registram o disparo. O rastro durável está nos commits e na linha de entrega em [`../historico/progress.md`](../historico/progress.md).

**A P-49 e a P-112 saíram no fechamento do item 52 (2026-11-03)**, o primeiro depois do item 50, que as encerrou no mesmo dia. O rastro durável está nos commits e na linha de entrega em [`../historico/progress.md`](../historico/progress.md).

**A P-74, a P-101, a P-103, a P-104, a P-105, a P-108 e a P-109 saíram no fechamento do item 50 (2026-11-03)**, o primeiro depois do item 49 que não as removeu: o item 48 encerrou a P-103 e a P-104, e o item 49 a P-74, a P-101, a P-105, a P-108 e a P-109, todas em 2026-11-02. O que a P-104 deixou pendente (o aceite do "redator" no texto em inglês) vive agora na P-116. O rastro durável está nos commits e nas linhas de entrega em [`../historico/progress.md`](../historico/progress.md).

**A P-106 e a P-111 saíram no fechamento do item 48 (2026-11-02)**, o primeiro depois do item 49 que não as removeu; o item 47 as encerrou no mesmo dia. O rastro durável está nos commits e na linha de entrega em [`../historico/progress.md`](../historico/progress.md).

**A P-28 e a P-78 saíram no fechamento do item 47 (2026-11-02)**, o item 40 as encerrou em 2026-10-29 e os fechamentos de 2026-11-01 passaram sem removê-las. O rastro durável está nos commits e na linha de entrega em [`../historico/progress.md`](../historico/progress.md).

**A P-94 saiu no fechamento do item 40 (2026-10-30)**, o primeiro depois do item 43, que a encerrou em 2026-10-29 pela medição do `smoke.md` do bloco: `scroll` = `frame` na linha `DIALOGO` em 1024x768 e em 1440x900. O rastro durável está nos commits e na linha de entrega em [`../historico/progress.md`](../historico/progress.md).

**A P-100 e a P-05 saíram no fechamento do item 38 (2026-10-21)**, o primeiro depois do item 39, que passou sem removê-las; o item 13 as encerrou em 2026-10-06. O rastro durável está nos commits e na linha de entrega em [`../historico/progress.md`](../historico/progress.md).

**A P-99 saiu no fechamento do item 13 (2026-10-06)**, o primeiro depois do item 34 que a encerrou
em 2026-10-05. O rastro durável está nos commits e na linha de entrega em
[`../historico/progress.md`](../historico/progress.md).

**A P-93 saiu no fechamento do item 37 (2026-10-04)**, o primeiro depois do item 33 que a encerrou
no mesmo dia. O rastro durável está nos commits e na linha de entrega em
[`../historico/progress.md`](../historico/progress.md).

**A P-84 e a P-92 saíram no fechamento do item 33 (2026-10-04)**, o primeiro depois do item 35 que as
encerrou em 2026-10-03. O rastro durável está nos commits e na linha de entrega em
[`../historico/progress.md`](../historico/progress.md).

**A P-55, a P-87 e a P-88 saíram no fechamento do item 32 (2026-09-27)**, o primeiro da `lane-b`
depois dos que as encerraram: a P-55 no item 30 (o espelho do `state.md` deixou de existir) e a P-87
e a P-88 no item 31 (o botão confere o host e o `deploy.sh` fixa `gatika-cl`), todas em 2026-09-26.
O item 16 as deixou para a lane que as abriu. O rastro durável está nos commits e nas linhas de
entrega em [`../historico/progress.md`](../historico/progress.md).

**A P-59, a P-75 e a P-79 saíram no fechamento do item 12 (2026-09-26)**, o primeiro posterior ao
do `backend-config-e-conteudo-de-documento` (item 29), que as encerrou em 2026-09-25 — a P-59 e a
P-79 por mecanismo, a P-75 por veredito escrito. O rastro durável está nos commits e na linha de
entrega em [`../historico/progress.md`](../historico/progress.md).

**O item 12 (`cicd-promocao-deploy-e-rollback`) fechou em 2026-09-26 sem encerrar ficha.** Abriu a
**P-86** (o dump pré-deploy nunca rodou num deploy com migration) e a **P-87** (o host recebe por
cópia o que o botão não promove), e emendou a **P-62**: o botão mora no corporativo sem Environment,
que é a mesma raiz do plano free. O próprio review do item disparou o gatilho da **P-87** ao mudar
`deploy.sh` e `backup-db.sh`, e o gatilho não foi pago: o host roda a versão da `main` de hoje, e as
correções só chegam lá pela integração seguida da reinstalação do runbook §7, que é do João.

**A P-88 nasceu depois do fechamento do item 12, no mesmo dia, por pedido do João.** A regra
"produção roda sempre imagem de `gatika-cl`, nunca do repositório pessoal" foi conferida em
produção e estava certa, mas o `deploy.sh` aceita trocar o dono por variável de ambiente. O João
escolheu registrar em vez de corrigir antes do merge.

**A P-82 saiu no fechamento do item 29 (2026-09-25)**, o primeiro posterior ao do
`harness-hooks-de-guarda` (item 28), que a encerrou em 2026-09-20 pelos dois lados do gatilho — a
spec dos hooks corrigida e o `trap` do `run-all.sh` provado nos dois sentidos. O rastro durável está
nos commits e na linha de entrega em [`../historico/progress.md`](../historico/progress.md).

**A P-58 saiu nos dois fechamentos de 2026-09-20** — o do `infra-producao-provisionamento-aws`
(item 10 v2), que integrou primeiro, e o do `harness-hooks-de-guarda` (item 28) —, os primeiros
posteriores ao do `frontend-arrumacao-de-testes` (item 27), que a encerrou em 2026-09-04 por
mecanismo. O rastro durável está nos commits e na linha de entrega em
[`../historico/progress.md`](../historico/progress.md).

**O item 10 v2 abriu três fichas e disparou uma sem pagar.** Nasceram a **P-77** (registro A, com a
Lotus), a **P-78** (a assinatura do certificado na página 2, achado colateral da Task 16) e a
**P-79** (o `FRONTEND_URL` como conteúdo de documento legal, aberta pelas correções do review). A
**P-80** e a **P-81** nasceram no próprio gate de fechamento, para que o custo estourado e a access
key não se percam no adiamento. E a **P-05** teve o gatilho *antes de subir para produção*
**disparado e não pago**, por decisão do João no gate — a ficha registra o disparo e o gatilho não
se desarma.

**As oito que estavam em rastro saíram nos dois fechamentos de 2026-09-04**: as cinco do
`frontend-dividas-de-mecanismo` (item 25) — `P-69`, `P-70`, `P-30`, `P-68` e `P-42` — no do item 27,
e as três do `backend-envelope-de-erro-e-recusa-de-dominio` (item 26) — `P-71`, `P-72` e a metade de
comportamento da `P-60` — no do item 22, o primeiro fechamento da `lane-a` desde então. Cada uma
fechou por mecanismo verde ou por decisão escrita, nenhuma por remoção na fé. O rastro durável está
nos commits e nas linhas de entrega em [`../historico/progress.md`](../historico/progress.md).

**A P-73 e a P-67 saíram neste fechamento** (2026-09-03), o primeiro posterior aos dos blocos que as
encerraram — a P-73 em 2026-09-02 (PR #93, `pnpm audit` de volta a 0 por bump só de lockfile) e a
P-67 em 2026-09-01 (a escala de raio virou dois tokens no `@theme`, com a catraca `RAIO_LITERAL`).
**O ID `P-73` está queimado:** a ficha aberta pelo item 25 nasceu com ele por engano e foi
renumerada para `P-74` no próprio fechamento. O rastro durável está nos commits e nas linhas de
entrega em [`../historico/progress.md`](../historico/progress.md).

**A P-61 e a P-63 saíram neste fechamento** (`frontend-decisoes-de-ui-pendentes`, 2026-09-01), o
primeiro posterior aos dos dois blocos que as encerraram em 2026-08-30 — os `title` do
`ProblemDetails` em `lang/<locale>/problem.php` nos três locales (P-61, com a borda do 419 viva na
**P-72**) e a legenda própria do `AppLineChart` (P-63). O rastro fica em
[`encerradas.md`](./encerradas.md), nos commits e nas linhas de entrega em
[`../historico/progress.md`](../historico/progress.md).

**A P-66 saiu no fechamento do `frontend-triagem-dos-audits-do-item-18` (2026-08-30)**, o primeiro
posterior ao do `hardening-performance-e-dados`, que a encerrou por mecanismo: a migration
`2026_08_28_000001_add_performance_indexes` criou o `login_logs_created_at_index` que o `EXPLAIN` do
`DELETE ... LIMIT 1000` passou a usar. O rastro fica no git e na linha de entrega em
[`../historico/progress.md`](../historico/progress.md).

**A P-02, a P-33 e a P-46 saíram nos fechamentos de 2026-08-29** (itens 6 e 18), os primeiros posteriores aos dos
blocos que as encerraram. A retenção de `audits` e de `login_logs` saiu por mecanismo
(`RetentionPolicy`, `PodarAuditoria`, `PodarLogins`, o índice `audits_created_at_index` e o
agendamento em `routes/console.php`/`scheduler`); a **P-46** saiu **remedida**, com o mini-reset
escopado de `index.css` sob catraca própria (`frontend/tests/preflight-escopado.test.ts`) e a borda
que ele abriu viva e nomeada na **P-63**. O rastro fica em [`encerradas.md`](./encerradas.md), nos
commits e nas linhas de entrega em [`../historico/progress.md`](../historico/progress.md).

**A P-46, a P-02 e a P-33 saíram neste fechamento**, o primeiro posterior aos dos blocos que as
encerraram: o mini-reset escopado de `index.css` com catraca própria (P-46, cuja borda virou a
**P-63**) e a retenção por mecanismo — `RetentionPolicy`, `PodarAuditoria`, `PodarLogins`, o índice
`audits_created_at_index` e o agendamento em `routes/console.php`/`scheduler` (P-02 e P-33). O
rastro delas está em [`encerradas.md`](./encerradas.md). A **P-03** e a **P-15** saíram nos dois fechamentos de 2026-08-25 — a
fatia 2 do `frontend-revisao-ui-por-modulo` e o `hardening-api-arquivos-e-abuso` —, os primeiros
posteriores aos dos blocos que as encerraram, e as duas foram remedidas antes de sair: o offset
injetado no container da worktree (medido com `printenv`), as seis `LOTUS_DEV_*` do
`docker-compose.yml`/`.env.example` no main tree e o `StudentTurmaData::$certificate` no detalhe do
aluno. A ficha viva mora em [`abertas.md`](./abertas.md); o rastro completo, em
[`encerradas.md`](./encerradas.md).

**A P-41 saiu no fechamento do `tabelas-coluna-de-acoes-e-largura` (2026-08-24)**, o primeiro
posterior ao do bloco que a encerrou, remedida antes de sair (`min-w-0` em `IdentityCell.tsx:74`).

**A P-47 e a P-50 saíram no fechamento anterior**, o primeiro posterior aos dos blocos que as encerraram
— e as duas foram **remedidas antes de sair**, não removidas na fé: os 9 redatores do dev carregam a
role e o `artisan test` do §6 terminou. **A P-40 saiu nos três fechamentos de 2026-08-22**,
posteriores ao do BD-12. **A P-29 e a P-35** já haviam saído no fechamento do BD-12, pelo mesmo
critério contra o BD-14. O rastro de todas fica nos commits e nas
linhas de entrega em
[`../historico/progress.md`](../historico/progress.md).
