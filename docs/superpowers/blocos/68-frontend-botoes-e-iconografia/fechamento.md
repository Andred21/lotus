# Fechamento — bloco 68 `frontend-botoes-e-iconografia`

Prova de cada critério de §7 da spec e de cada decisão D1–D16. Teste citado pelo arquivo e pelo
título do `it`; captura citada pelo arquivo em `visual/`; o que nem teste nem captura fecha vai como
"veredito do João".

## §7 Critério de aceite

| # | Critério | Prova |
|---|---|---|
| 7.1 | build, lint e test verdes | `pnpm lint` / `pnpm test` / `pnpm build` exit 0 no HEAD do fechamento (§Gate final abaixo) |
| 7.2 | Passada visual, dois temas, 1440 e 390 | `visual/` (só no disco, fora do Git por pedido do João), tabela "Telas, temas e larguras" em §Passada visual |
| 7.3 | Contraste medido e registrado | tabela §Contraste abaixo; `tests/button-roles.test.ts` (primário "a pior ponta é a do hover (4,55:1 sobre #1d7db0)"; navy "o terciário branco, com o hover composto, passa 4,5 sobre o navy"; tipo "no escopo navy o matiz é o do escuro e passa ≥ 3:1 sobre o secundário composto"); `tests/brand-ink.test.ts` "a tinta do claro passa AA em texto (4,5:1) e em elemento gráfico (3:1)" |
| 7.4 | Sem `AppButton` com só `AppIcon` filho; sem `outlined` sem `severity`; só-ícone quadrado; sem `weight` em `features/**` | catracas `BOTAO_ICONE_FILHO`, `BOTAO_SEM_PAPEL`, `PESO_DE_ICONE_NO_SITIO` em `frontend/eslint.config.js` (lint exit 0); `AppButton.test.tsx` "só-ícone sai bold, 22px e com p-button-icon-only" |
| 7.5 | Nenhum clicável regular, nenhum informativo bold, nas telas da passada | veredito A em §Passada visual; UI-05 (fechar e maximizar do diálogo) e as setas das abas e o fechar do toast corrigidos na rodada final da revisão (o `primeSlotIcon` com peso `bold`, em `shared/ui`) |
| 7.6 | 14 abas com ícone; menu D8; colisões §6.6 | 14 `ModuleTab`/`AppTabPanel` com `icon` (Comercial 2, Administração 3, Pessoas 2, Certificados 2, Turma 5), nomes iguais à tabela §6.5; `navigation.test.ts` "Comercial briefcase, Operação turma, Pessoas people"; `src/shared/config/iconSemantics.test.ts` |

## Decisões

| D | Decisão | Prova |
|---|---|---|
| D1 | Primário gradiente, rótulo branco | `button-roles.test.ts` "os valores de repouso, hover e active são os do contrato"; `AppButton.test.tsx` "primary, secondary e compact pintam por classe de papel" |
| D2 | Secundário gradiente neutro | `button-roles.test.ts` "secundário (§6.1)" |
| D3 | Clicável bold, selecionado fill, informativo regular | `AppButton.test.tsx` peso e tamanho; `AppTabView.test.tsx` "aba ativa fill, inativa bold"; `AppSubNav.test.tsx` "item ativo fill, inativo bold"; `SidebarItem.test.tsx` "ícone inativo bold, ativo fill"; `ArchiveSwitch.test.tsx`; catraca `PESO_DE_ICONE_NO_SITIO`; veredito A em §Passada visual |
| D4 | Só-ícone 22px, tinta de ação | `AppButton.test.tsx` "só-ícone sai bold, 22px"; `button-roles.test.ts` "tinta de ação (§6.3)"; `brand-ink.test.ts` |
| D5 | Recolher da sidebar `SidebarSimple`, só-ícone fantasma | `Sidebar.tsx` `icon="sidebarToggle"` (`SidebarSimple`); `AppIcon.test.tsx`; veredito F em §Passada visual (`shell-recolhida-*`) |
| D6 | Login com idioma e tema na família do secundário | `AppearanceControls.test.tsx` "idioma e tema usam secondary no topo e no login"; `visual/login-*` |
| D7 | Abas com ícone em todos os módulos | §7.6; `AppTabView.test.tsx` "ícone da aba" |
| D8 | Comercial `Briefcase`, Operação `UsersThree`, Pessoas `AddressBook` | `navigation.test.ts`; `icons.ts` `briefcase: Briefcase`, `turma: UsersThree`, `people: AddressBook` |
| D9 | Ativos `CheckCircle`, fill quando selecionado | `ArchiveSwitch.test.tsx` "Ativos mostra checkCircle e Arquivados mostra archive, nos dois estados" e "o selecionado é secondary com ícone fill" |
| D10 | Tipo de arquivo na cor do tipo | `AppFileRow.test.tsx` "cor do tipo"; `button-roles.test.ts` "cor do tipo de arquivo (§6.7)"; `AppButton.test.tsx` "cor do tipo de arquivo" |
| D11 | Enviar dentro do cartão do documento | `DocumentTypeCard.test.tsx` "canSubmit mostra Subir arquivo, secundário e com rótulo, e o nome acessível leva o tipo"; `EvaluacionesCard.test.tsx` "o enviar de cada slot é Subir arquivo, secundário e com rótulo"; `AppFileSlot.test.tsx` "vazio mostra Subir arquivo com rótulo e classe do secundário" |
| D12 | Abordagem 1 | a branch inteira (wrappers de `shared/ui` decidem papel e peso; sítio só declara intenção) |
| D13 | Diálogos navy, executa no 69 | aqui só os papéis: `button-roles.test.ts` "escopo navy (§6.1)" |
| D14 | Fichas 68 e 69 no backlog por esta PR | `docs/superpowers/backlog.md` §68 e §69 (+46 linhas na branch) |
| D15 | Cancelar/Fechar seguem `text` | `.claude/rules/frontend-estilizacao.md` mantém a linha, com nota do 69 |
| D16 | Botão que entrega arquivo mostra o formato | `HistorialExportActions.test.tsx` "o ZIP leva o arquivo compactado, e a planilha o arquivo de planilha"; `AppButton.test.tsx` "ícone sem cor de tipo (ZIP, verbo) segue o rótulo" |

## Contraste medido (§7.3)

Método: `getComputedStyle` do elemento e do `svg`, fundo efetivo composto até a raiz, razão WCAG 2.x pela pior ponta do gradiente. Alvo: rótulo ≥ 4,5:1, ícone ≥ 3:1. Medido no HEAD 86070089, antes das quatro correções visuais. Elas mexem em geometria e quebra de linha, não em cor.

| Papel | Tema / escopo | Pior estado | Primeiro plano | Fundo | Razão | Alvo |
|---|---|---|---|---|---|---|
| Primário (Nuevo instructor) | claro e escuro / página | hover | #ffffff | #1d7db0 a #186b94 | 4,55 | 4,5 |
| Primário (Crear) | claro e escuro / navy (rodapé de diálogo) | hover | #ffffff | #1d7db0 a #186b94 | 4,55 | 4,5 |
| Secundário (Subir archivo) | claro / página | active | #1e293b | #eef2f6 a #e2e8f0 | 11,87 | 4,5 |
| Secundário (Subir archivo) | escuro / página | hover | #f5f5f5 | #3b4a60 a #2d3c52 | 7,94 | 4,5 |
| Secundário (idioma) | claro e escuro / navy (topo) | hover | #ffffff | #354d5c a #223c4d | 8,85 | 4,5 |
| Terciário (Archivados) | claro / página | hover | #334155 | #f6f9fc | 9,80 | 4,5 |
| Terciário (Archivados) | escuro / página | hover | #efefef | #253041 | 10,50 | 4,5 |
| Terciário (Cancelar, usuário, Volver) | claro e escuro / navy e página | repouso | #ffffff, #475569, #cccccc | #0f2b3d, #f1f5f9, #0b1220 | 6,92 | 4,5 |
| Só-ícone de ação (Ver, Descargar, Reenviar) | claro / página | hover | #186b94 | #f6f9fc | 5,57 | 3 |
| Só-ícone de ação (Ver, Descargar, Reenviar) | escuro / página | hover | #f5f5f5 | #2c3647 | 10,58 | 3 |
| Só-ícone perigo (Eliminar) | claro / página | active | #b32b23 | #fce1e1 | 5,18 | 3 |
| Só-ícone perigo (Eliminar) | escuro / página | active | #ff8780 | #413444 | 5,00 | 3 |
| Só-ícone secundário e terciário (tema, recolher) | claro e escuro / navy (topo) | hover | #ffffff | #364d5c a #223c4c | 8,85 | 3 |
| Ícone de tipo PDF sobre o secundário | claro / página | active | #dc2626 | #eef2f6 a #e2e8f0 | 3,92 | 3 |
| Ícone de tipo PDF sobre o secundário | escuro / página | hover | #f87171 | #3b4a60 a #2d3c52 | 3,25 | 3 |
| Ícone de tipo DOCX sobre o secundário | claro / página | active | #2563eb | #eef2f6 a #e2e8f0 | 4,19 | 3 |
| Ícone de tipo DOCX sobre o secundário | escuro / página | hover | #60a5fa | #3b4a60 a #2d3c52 | 3,54 | 3 |
| Chip de tipo PDF (DOM) | claro | repouso | #dc2626 | #fbe9e9 | 4,12 | 3 |
| Chip de tipo PDF (DOM) | escuro | repouso | #f87171 | #413544 | 4,18 | 3 |
| Chip de tipo Word (token) | claro / escuro | repouso | #2563eb / #60a5fa | #e9effd / #293d5a | 4,50 / 4,34 | 3 |
| Chip de tipo planilha (token) | claro / escuro | repouso | #15803d / #4ade80 | #e8f2ec / #254646 | 4,39 / 5,90 | 3 |
| Chip de tipo imagem (token) | claro / escuro | repouso | #7c3aed / #a78bfa | #f2ebfd / #34395a | 4,91 / 4,13 | 3 |

Total: 145 medições de botão, aba e ícone de fechar (139 da passada mais 6 do Historial), mais as razões de chip. Nenhuma ficou abaixo do alvo. Pior rótulo: 4,55:1, primário em hover. Pior ícone: 3,25:1, PDF no escuro sobre o secundário em hover.

Word, planilha e imagem foram medidos por token. O ambiente só tem PDF, e o PDF do DOM confere com o token.

## Passada visual

Passada em 2026-11-28, sessão `lotus68-visual`, logada como admin, somente leitura, idioma ES. Primeira passada no HEAD 86070089. Complemento no HEAD 622682a1, depois das correções UI-01 a UI-04. Capturas em `visual/`, fora do Git por pedido do João (ignoradas pelo `.gitignore`; ficam só no disco da lane).

### Telas, temas e larguras

| Tela | Claro e escuro, 1440 | Claro e escuro, 390 |
|---|---|---|
| Personas, aba Instructores | `personas-redatores-{light,dark}-1440.png` | `personas-redatores-{light,dark}-390.png` (recapturadas) |
| Menu kebab da linha | não capturado | `personas-kebab-menu-dark-390.png` |
| Redator, documentos | `redator-documentos-{light,dark}-1440.png` | `redator-documentos-{light,dark}-390.png` |
| Redator, slot vazio em Editar | não capturado | `c-subir-slot-vazio-redator-dark-390.png` |
| Redator, formulário (UI-07) | não capturado | `ui07-redator-form-dark-390.png` |
| Turma, Alumnos | `turma-alumnos-{light,dark}-1440.png` | `turma-alumnos-{light,dark}-390.png` |
| Turma, Documentación | `turma-documentacion-{light,dark}-1440.png` | `turma-documentacion-{light,dark}-390.png` (recapturadas) |
| Certificados, Emisión | `certificados-emision-{light,dark}-1440.png` | `certificados-emision-{light,dark}-390.png` |
| Certificados, Historial | `certificados-historial-{light,dark}-1440.png` | `certificados-historial-{light,dark}-390.png` |
| Comercial | `comercial-{light,dark}-1440.png` | `comercial-{light,dark}-390.png` (recapturadas) |
| Administración | `administracion-{light,dark}-1440.png` | `administracion-{light,dark}-390.png` |
| Diálogo com rodapé | `dialogo-footer-{light,dark}-1440.png` | `dialogo-footer-{light,dark}-390.png` |
| Tooltip do certificado, escuro | `tooltip-certificado-dark-1440.png` | `tooltip-certificado-dark-390.png` |
| Shell, topo expandido | `shell-header-expandida-{light,dark}-1440.png` (recapturadas) | visto em toda captura a 390 |
| Shell, sidebar recolhida | `shell-recolhida-{light,dark}-1440.png` | visto em toda captura a 390 |
| Login | `login-{light,dark}-1440.png` | `login-{light,dark}-390.png` |

A 1024 (claro) a primeira passada mediu todas as telas acima, sem captura arquivada. Comparação lado a lado dos botões: `visual/comparacao-botoes.html`.

### Vereditos A a G

| Conf. | Veredito |
|---|---|
| A. Peso do ícone (§7.5) | Falha parcial na passada, corrigida depois. Maximizar e Cerrar do cabeçalho de diálogo (Prime) eram clicáveis em regular (UI-05; corrigido na rodada final, ver UI-05 abaixo). O olho de "Show password" do login também saía em regular e foi corrigido em 87fb1988. Paginador e caret de dropdown são regular por decisão da §6.2. Nenhum informativo em bold. |
| B. Abas a 390 | OK. Nenhum transbordo de página (390/390 em todas as telas). Personas e Comercial passaram a ter seta de rolagem (UI-03). Turma já tinha. Certificados cabe sem rolar. |
| C. "Subir archivo" a 390 | OK. Os 4 botões da turma medem 172x46, em uma linha, e terminam dentro do cabeçalho do cartão (302 contra 325; 311 contra 316). Slot vazio do redator em Editar: 172x46. Em Ver não há botão. |
| D. Tooltip do certificado | OK, sem mudança. Abre à direita, sem corte de texto. |
| E. Upload desabilitado | Não alcançado. |
| F. Geometria do shell | OK. Só-ícone 48x48 (tema, recolher, Ver). Idioma 63,4x48, na altura do tema. Ícone de 22px centrado. |
| G. Contraste | OK. 145 medições, nenhuma abaixo do alvo. Pior rótulo 4,55:1. Pior ícone 3,25:1. |

Medidas depois das correções, a 390x844, ES (claro e escuro iguais):

- Página: `scrollWidth` 390 contra `innerWidth` 390 em turma Documentación, Comercial e Personas.
- Turma Documentación: 4 botões "Subir archivo" em 172,1x46 (x 130 a 302,1 e x 139 a 311,1). Cabeçalhos do cartão terminam em 325 e 316.
- ArchiveSwitch (Comercial e Personas): grupo x 113 a 342 (229 de largura), dentro do cartão x 96 a 359. Activos x 113 a 229 e Archivados x 113 a 255, em duas linhas.
- Abas: Comercial tablist 306/261 e Personas 298/261, com a seta "próxima" visível (x 310 a 358). Turma 803/261, com as duas setas.
- Tema 48x48. Idioma 63,4x48. A 1440 os dois ficam alinhados no topo.

### Achados UI-01 a UI-07

| ID | Achado | Destino |
|---|---|---|
| UI-01 | "Subir archivo" saía do cartão e quebrava em duas linhas na turma a 390 | Corrigido em 622682a1. Antes 127x66, até x=418. Depois 172x46, dentro do cartão. |
| UI-02 | ArchiveSwitch vazava 17px à esquerda do cartão a 390 | Corrigido em d7cffb64. Antes grupo x 80 a 342. Depois x 113 a 342, dentro do cartão. Custo: os dois botões empilham a 390. |
| UI-03 | Segunda aba cortada e sem seta em Personas e Comercial a 390 | Corrigido em 29615f14 (`scrollable` nas duas telas). Seta visível, página 390/390. |
| UI-04 | Só-ícone 48x46 e idioma 63x42 ao lado do tema | Corrigido em e67e35d1. Só-ícone 48x48 e idioma 63,4x48. |
| UI-05 | Maximizar e Cerrar do cabeçalho de diálogo em regular | Corrigido no 68, na rodada final da revisão. A premissa "fora de `shared/ui`" estava errada: o `DialogFrame` é de `shared/ui` e passa os ícones por `primeSlotIcon`. Fechar, maximizar e restaurar do diálogo, setas de rolagem das abas (`AppTabView`) e fechar do toast (`AppToast`) agora vão em bold; `AppDialog.test.tsx`, `AppTabView.test.tsx` e `AppToast.test.tsx` comparam o path com o do bold. Isenções da §6.2 intactas (chevron e limpar do dropdown, calendário, paginador). |
| UI-06 | Dois erros de React no console em toda página com abas (`prevButton` e `nextButton` no DOM) | Pendência, decisão do João. O aviso só aparece em dev. O PrimeReact 10.9.8 espalha `prevButton` e `nextButton` na div do `TabView`, e nenhuma saída coube dentro de `AppTabView`. |
| UI-07 | Formulário do diálogo de edição do redator transborda na horizontal a 390 | Bloco 69. Evidência em `ui07-redator-form-dark-390.png`. |

Achado novo do complemento: no login, o olho de "Show password" era clicável em regular. Corrigido no dono (`AppPassword`, `primeSlotIcon` com peso opcional) em 87fb1988; `AppPassword.test.tsx` compara o path com o do bold nos dois estados.

### Estados não alcançados

- Upload desabilitado: nenhum `.p-fileupload-choose.p-disabled` em nenhuma tela. Não há registro arquivado, e a turma concluída mantém o upload ativo.
- Navegação por teclado e ordem de foco: não percorridas.
- Documentos Word, planilha e imagem em cartão: só PDF no ambiente. Medidos por token.
- Active de aba ativa, toast, estado vazio e loading: não medidos.
- Login: as capturas do complemento vêm de uma sessão nova sem autenticação (headless, EN). Nenhuma credencial digitada.

## Veredito do João

Levado em 2026-11-28, na execução:

- UI-05, Maximizar e Cerrar do cabeçalho de diálogo em regular: o adiamento para o bloco 69 foi revertido, porque a premissa ("o ícone é do Prime, fora de `shared/ui`") estava errada. Corrigido no 68, em `shared/ui`; a ficha do 69 no `backlog.md` perdeu essa parte.
- UI-06, erro de console `prevButton`/`nextButton`: primeiro "corrigir aqui"; com o conserto bloqueado no Prime (só `pnpm patch` ou seta por CSS), virou pendência, aberta no `/finalizar-bloco`.
- UI-07, formulário do redator a 390: bloco 69.

## Gate final

No HEAD 0b53c731, depois da rodada de correção da revisão final da branch (`ed8cd3f2..0b53c731`, re-revisão com todos os achados ADDRESSED), de `frontend/`:

```
lint exit 0
 Test Files  322 passed (322)
      Tests  2740 passed (2740)
test exit 0
✓ built in 1.37s
build exit 0
```
