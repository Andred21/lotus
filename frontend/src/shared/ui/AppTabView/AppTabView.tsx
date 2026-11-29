import { Children, cloneElement, createElement, isValidElement } from 'react'
import type { ReactElement, ReactNode } from 'react'
import { TabView, TabPanel } from 'primereact/tabview'
import type { TabPanelProps, TabViewProps } from 'primereact/tabview'
import { useTranslation } from 'react-i18next'
import { primeSlotIcon, renderIcon } from '../AppIcon'
import type { IconProp } from '../AppIcon'
import { mergePt } from '../mergePt'

// Setas de rolagem da régua de abas: o Prime desenha o SVG; o botão é dele. Clicáveis,
// então em bold (§7.5).
// `prevButton`/`nextButton` existem em runtime (`tabview.cjs.js:772,794`) e faltam
// no `TabViewProps` do pacote; por isso vão num objeto à parte, espalhado, e não
// como atributo JSX (que o tsc recusaria).
const SCROLL_ICONS = {
  prevButton: primeSlotIcon('chevronLeft', 20, undefined, 'bold'),
  nextButton: primeSlotIcon('chevronRight', 20, undefined, 'bold'),
}

export type { TabViewProps as AppTabViewProps } from 'primereact/tabview'

const appTabViewPt = {
  panelContainer: { className: 'p-0' },
}

export interface AppTabPanelProps extends TabPanelProps {
  /** Ícone do registro, à esquerda do rótulo: bold na aba inativa, fill na ativa. */
  icon?: IconProp
}

/**
 * Aba do `AppTabView`. O `TabView` do Prime NUNCA renderiza o `TabPanel`: ele lê as
 * props do elemento filho e desenha o cabeçalho e o painel por conta própria.
 * Por isso o `icon` não é tratado aqui (este componente não roda dentro do
 * `TabView`), e sim no `AppTabView`, que o converte em `headerTemplate`. O que
 * este wrapper garante é que o `TabView` ainda o reconheça como aba: ele compara
 * `child.type.displayName` com `'TabPanel'` (`ObjectUtils.isValidChild`).
 */
export function AppTabPanel(props: AppTabPanelProps) {
  const { icon, ...rest } = props
  void icon
  return <TabPanel {...rest} />
}
AppTabPanel.displayName = 'TabPanel'

/**
 * Cabeçalho com o glifo antes do rótulo. O `headerTemplate` do Prime SUBSTITUI o
 * `<a role="tab">` inteiro, então em vez de reescrevê-lo (e perder o `role`, o
 * `aria-selected`, o teclado e o `pt`) clona-se o `options.element` e põe o glifo
 * como primeiro filho. O peso é daqui, não do sítio: a lei do ícone é que quem é
 * dono do controle decide (`.claude/rules/frontend-estilizacao.md` §Ícone).
 */
function tabHeaderWithIcon(icon: IconProp) {
  return (options: { element: ReactNode; selected: boolean }) => {
    const element = options.element as ReactElement<{ children?: ReactNode }>
    return cloneElement(
      element,
      undefined,
      renderIcon(icon, { weight: options.selected ? 'fill' : 'bold', size: 'md', className: 'mr-2 shrink-0' }),
      ...Children.toArray(element.props.children),
    )
  }
}

/**
 * `Array.map`, não `Children.map`: o `Children.map` DESCARTA o que o callback devolve
 * vazio, e o `{podeVer && <AppTabPanel/>}` que deixa um `false` na lista precisa seguir
 * contando no índice (o Prime o conta). Lista aninhada desce recursivamente.
 */
function withTabIcons(children: ReactNode): ReactNode[] {
  const lista = Array.isArray(children) ? children : [children]
  return lista.map((child: ReactNode) => {
    if (Array.isArray(child)) return withTabIcons(child)
    if (!isValidElement<AppTabPanelProps>(child) || child.type !== AppTabPanel || !child.props.icon) return child
    return cloneElement(child, { icon: undefined, headerTemplate: tabHeaderWithIcon(child.props.icon) })
  })
}

export function AppTabView({ pt, children, ...props }: TabViewProps) {
  const { t } = useTranslation()
  // `scrollable` é do CHAMADOR, não default daqui. Sem ela a régua de abas
  // transborda sem seta, sombra ou qualquer sinal de que há mais aba fora da
  // tela, e em 390x844 três das cinco abas da turma nasciam invisíveis (UI-06 da
  // revisão de 2026-08-23) — é por isso que `TurmaDetailPage` a liga.
  //
  // Ligada por PADRÃO, como nasceu, a prop passava a valer também para os quatro
  // `ModuleTabs` (CommercialPage, AdministracionPage, PeoplePage,
  // CertificatesPage), e nenhum deles foi medido: `p-tabview-scrollable` troca a
  // nav por um contêiner com `overflow: hidden` (`tabview.cjs.js:156`), e dizer
  // que isso não muda nada nessas telas era suposição — a run de Comercial foi
  // justamente a que o bloco cortou (Q-3 do review de 2026-08-24). Liga-se por
  // sítio, conforme cada tela for medida.
  //
  // O NOME desses dois botões é piso daqui, pelo `pt`. O PrimeReact os rotula
  // com `api.ariaLabel('prevPageLabel')`/`'nextPageLabel'`
  // (`tabview.cjs.js:782,804`), que resolvem contra a locale GLOBAL dele. Esse
  // locale hoje segue o idioma da interface (`registerPrimeLocales`, em
  // `shared/config/primeLocale.ts`), mas o texto dele é "Página siguiente": o
  // controle rola ABAS e não páginas — e antes do bloco 66 o valor vinha do
  // inglês, "Next Page" medido em tela espanhola. Dois erros num rótulo só. O
  // piso daqui fica como DEFESA explícita, por componente, com palavra de aba. Mesma classe do "Choose Date" (UI-09 de 2026-08-17) e do
  // `emptyMessage` do `AppDropdown`, e mesmo remédio: chave nossa nas 3 locales.
  //
  // O piso entra DEPOIS do `pt` do chamador, pela mesma disciplina do
  // `customUpload` do `AppFileUpload`: acessibilidade não é o que um call site
  // desliga sem querer. O aninhamento de `mergePt` é o que mantém o default
  // daqui como PISO — até 2026-08-28 um `pt` qualquer do chamador SUBSTITUÍA o
  // default inteiro e o `p-0` do `panelContainer` sumia em silêncio (achado C3).
  // `createElement` com os filhos espalhados: passar o array como UM filho faria o React
  // cobrar `key` de cada aba, e as abas nascem como filhos estáticos do chamador.
  return createElement(
    TabView,
    {
      ...SCROLL_ICONS,
      pt: mergePt<TabViewProps['pt']>(mergePt(appTabViewPt, pt), {
        prevButton: { 'aria-label': t('common.tabsScrollPrev') },
        nextButton: { 'aria-label': t('common.tabsScrollNext') },
      }),
      ...props,
    },
    ...withTabIcons(children),
  )
}
