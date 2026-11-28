import type { ReactNode } from 'react'
import { AppButton } from '../AppButton';
import { pageTitleClass } from '../typography'

export interface DetailHeaderProps {
  /** Link de volta ao módulo. O protótipo abre toda tela de detalhe com ele.
   * Nos estados quebrados ele é o que impede a tela de virar beco sem saída —
   * Reintentar recarrega, não sai. */
  back?: { label: string; onClick: () => void }
  /** Título da página — **obrigatório**. Era opcional "quando não há entidade
   * para nomear" (falha de carga, id inexistente), e como este componente é o
   * dono único do `h1` da tela de detalhe, esses ramos abriam a página sem
   * nível 1 nenhum (Q-5 do review de 2026-08-12). Sem entidade, quem compõe
   * titula o ESTADO — "Cargando…", "Presupuesto no encontrado". */
  title: string
  /** Título só para leitor de tela (`sr-only`). Para os ramos em que a mesma
   * frase já aparece na tela por outro caminho — a barra de título do
   * `AppDetailSkeleton`, o texto em destaque do `AppErrorState` —, repeti-la em
   * `h1` visível seriam dois títulos; escondida, a árvore de cabeçalhos ganha o
   * nível 1 sem mudar nada do que se vê. */
  titleHidden?: boolean
  /** Linha de identificação sob o título (cliente, RUT, vínculo). */
  subtitle?: ReactNode
  /** Tags de estado e modalidade, à direita. */
  tags?: ReactNode
  /** Ações da página, à direita das tags (spec D1: em detalhe, a ação primária
   * mora no cabeçalho da página, não na toolbar do card). */
  actions?: ReactNode
}

/**
 * Cabeçalho de página de detalhe. Apresentacional puro — não conhece feature,
 * não conhece rota: quem navega é o `onClick` de quem compõe.
 *
 * Separado do `PageHeader` de propósito (spec D13): página de módulo não tem
 * ação no cabeçalho desde a Task 17, e devolver `actions` lá reabriria a porta
 * que D1 fechou.
 */
export function DetailHeader({ back, title, titleHidden, subtitle, tags, actions }: DetailHeaderProps) {
  return (
    <div className="mb-6 flex flex-col gap-4">
      {/* Ação terciária, não de marca: este botão ANTECEDE a ação primária da
        * página, e vestir a mesma marca dizia que sair e agir pesam igual
        * (achado B2 do audit de 2026-08-26). `text` do tema, com a tinta
        * secundária subindo para a do corpo no hover. A tinta é por variável do
        * terciário (`brand-theme.css`), e não por `text-[...]`: a regra do papel é sem
        * layer e vence utility de cor. */}
      {back && (
        <AppButton
          className="w-fit [--btn-tertiary-ink:var(--text-color-secondary)] [--btn-tertiary-ink-hover:var(--text-color)]"
          text
          icon="arrowLeft"
          label={back.label}
          onClick={back.onClick}
        />
      )}
      {/* `h1` pelo mesmo motivo do PageHeader (UI-02 do review de 2026-08-12):
        * em página de detalhe o dono do título é este componente. Sai SEMPRE —
        * condicioná-lo ao `title` era o que deixava carga, falha e
        * não-encontrado sem nível 1 (Q-5).
        *
        * Escondido, ele sai da LINHA e vira filho direto daqui: `sr-only` é
        * `position: absolute`, então não é item flex e não conta o `gap-4`.
        * Dentro da linha, ela ficava com altura zero mas seguia sendo item, e o
        * gap abria 1rem de espaço morto acima do esqueleto e do cartão de erro
        * (S-2 do re-review de 2026-08-12). Pela mesma razão a linha só existe
        * quando tem o que mostrar. */}
      {titleHidden && <h1 className="sr-only">{title}</h1>}
      {(!titleHidden || subtitle || tags || actions) && (
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-baseline sm:gap-2">
          {/* `items-baseline`, e não `items-start`: o `h1` logo abaixo carrega
            * `mb-4` — e, desde a E2, nenhuma margem superior. Alinhar pelo TOPO
            * do bloco punha as tags acima do centro do título que elas
            * qualificam, mais perto do botão "Voltar" do que do próprio título,
            * e o estado da turma lia como enfeite solto no canto (UI-08 da
            * revisão de 2026-08-23). Pela linha de base a tag pousa sobre a
            * linha do título sem que a margem do `h1` — que é o espaçamento
            * abaixo do cabeçalho — precise mudar. Os pixels citados na revisão
            * mediam o `my-[0.83em]` de então; a razão do alinhamento não muda
            * com o valor da margem.
            *
            * O `sm:self-center` é a contraparte, e mora SÓ no slot `actions`: a
            * linha de base foi escolhida para a TAG pousar sobre a linha do
            * título, e o mesmo alinhamento levava junto o botão, mais alto que a
            * tag, empurrando o bloco para cima (Minor 5 do review da fatia 1).
            *
            * Q-1 do review de 2026-08-25: `self-center` num contêiner COMUM aos
            * dois slots tirava a tag da linha de base junto com o botão — o
            * UI-08 de volta, espelhado, no `BudgetDetailPage`, único consumidor
            * que passa os dois. Por isso `tags` e `actions` são itens IRMÃOS da
            * linha, cada um alinhando por conta própria; e por isso o
            * `justify-between` saiu, trocado pelo `sm:flex-1` do bloco do título,
            * que empurra os dois para a direita sem espalhá-los.
            *
            * O embrulho existe só abaixo do `sm`, onde a linha é coluna e os
            * dois slots ainda dividem uma faixa: `sm:contents` o dissolve, e os
            * filhos viram itens diretos da linha exatamente onde o alinhamento
            * passa a importar.
            *
            * P-108: o `sm:flex-1` zera a base, e com o `min-w-0` o bloco do
            * título encolhia até 165px em 1024 no `BudgetDetailPage` (tag e três
            * ações `shrink-0`), com o RUT `whitespace-nowrap` do subtítulo vazando
            * para baixo do "Agregar cotización". `sm:min-w-min` para o encolhimento
            * no conteúdo mínimo, e o `sm:flex-wrap` da linha leva tag e ações para
            * a linha de baixo quando nem isso cabe. Abaixo do `sm` a linha é
            * coluna e o `min-w-0` segue valendo.
            *
            * Review final do bloco 49: o `sm:flex-1` só empurra à direita o que
            * está na MESMA linha do título; na quebra, as ações desciam alinhadas
            * à esquerda (medido em 1024 no orçamento). `sm:ml-auto` no slot
            * `actions` as leva à direita na linha 2; sem quebra o título `flex-1`
            * já consumiu o espaço livre e a margem auto vale zero — nada muda. */}
          <div className="min-w-0 sm:min-w-min sm:flex-1">
            {/* Mesma grafia e mesma margem do `PageHeader`: título de página é
              * um papel só, e sair em duas vozes fazia a tela mudar de voz ao
              * navegar para o detalhe (achado A1). A margem de cima some com a
              * E2 — o mini-reset zera `h1..h6` e o respiro é do contêiner. */}
            {!titleHidden && (
              <h1 className={`mb-4 ${pageTitleClass}`} style={{ color: 'var(--text-color)' }}>
                {title}
              </h1>
            )}
            {/* <div> e não <p>: o subtítulo recebe célula de identidade, cujo
              * avatar é sempre um <div> (avatar.cjs.js:254). <div> dentro de
              * <p> é inválido — o parser fecha o <p> antes e o DOM se
              * reorganiza sozinho. Mesmas classes, mesmo token. */}
            {subtitle && (
              <div className="mt-1 text-sm" style={{ color: 'var(--text-color-secondary)' }}>{subtitle}</div>
            )}
          </div>
          {(tags || actions) && (
            <div className="flex flex-wrap items-center gap-2 sm:contents">
              {tags && <div className="flex flex-wrap items-center gap-2 sm:shrink-0">{tags}</div>}
              {actions && (
                <div className="flex flex-wrap items-center gap-2 sm:ml-auto sm:shrink-0 sm:self-center">{actions}</div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
