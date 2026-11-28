// Estilos Tailwind nomeados do AppButton. Adicione novos aqui e selecione
// via prop `variant` no call site — mantém o JSX limpo e a estilização
// centralizada (fora da renderização).

// Os papéis de botão pintam por CLASSE (`lotus-btn-primary`, `lotus-btn-secondary`),
// e a cor mora em variáveis do `brand-theme.css`, por tema. Nenhuma utility de cor
// aqui, de propósito: é o que deixa o escopo navy (topo, sidebar, cabeçalho e rodapé
// do diálogo) redefinir o papel sem tocar no botão (bloco 68, spec §6.1). O foco
// visível é o contorno global, que lê `--focus-stroke`; nenhuma classe o zera (UI-03 do
// review de 2026-08-11). O anel do Lara, esse sim, o `box-shadow` do papel substitui
// (`brand-theme.css`, bloco do D-P9).

export const appButtonStyles = {
  /**
   * Ação primária. É o botão que abre módulo, salva diálogo e confirma
   * emissão — 17 call sites com `label=`.
   *
   * **Não declara padding nem tamanho de fonte, de propósito.** Herda o
   * `.p-button` do Lara-Lotus (`0.75rem 1.25rem`, `1rem`), que é a geometria
   * que estes 17 sítios já pagam hoje sob o nome `brandIcon`. Declarar aqui a
   * geometria do antigo `brandLabel` (`px-3 py-2.5 text-sm`) encolheria os 17
   * — fonte 16→14, padding 20→12. O audit de 2026-08-26 supôs que o rename
   * seria byte-idêntico; medido, os dois lados divergiam, e o lado com 17
   * sítios é o que fica parado (spec D3).
   */
  primary: 'lotus-btn-primary flex items-center justify-center',
  /**
   * Ação secundária: o contorno em degradê sobre a superfície (claro) ou o
   * translúcido (escuro e escopo navy). Serve também ao selecionado de um
   * alternador e a idioma e tema no topo e no login. Como o `primary`, não declara
   * padding nem fonte: herda a geometria do tema.
   */
  secondary: 'lotus-btn-secondary flex items-center justify-center',
  /** A geometria apertada, para caber onde a do tema não cabe — "Aprobar" dentro da
   * linha de cotação e salvar do editor de importação —, com as cores do primário. */
  compact: 'lotus-btn-primary flex items-center gap-1 px-3 py-2.5 text-sm',
  /**
   * Sem superfície: fundo, padding e hover do `.p-button` zerados. É o gatilho
   * que embrulha avatar e identidade no header — ali quem pinta são os filhos,
   * e uma superfície própria desenharia uma segunda caixa em volta do bloco.
   *
   * Não é "botão invisível": o que sobra é justamente o que justifica ser um
   * <button> — área de clique única e ANEL DE FOCO em volta do bloco inteiro.
   * O anel não entra na conta de zerar nada; zerá-lo foi o UI-03 de 2026-08-11.
   *
   * Os `!` vieram verbatim do call site que este variant substitui (Q-4 do
   * review de 2026-08-12) — a exigência era resultado idêntico ao de hoje. Eles
   * não são prova de necessidade: o Prime inteiro (folha do tema e CSS injetado
   * em runtime) vive em `@layer primereact`, abaixo do layer das utilities.
   * Ficam como a marcação de override sobre raiz de componente Prime que o
   * shell já usa (`mx-0!` no Header); tirá-los é experimento visual à parte.
   */
  noSurface: 'bg-transparent! p-0! hover:bg-transparent!',
} as const

export type AppButtonVariant = keyof typeof appButtonStyles
