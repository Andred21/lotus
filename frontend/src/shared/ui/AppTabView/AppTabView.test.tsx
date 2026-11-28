import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { AppIcon } from '../AppIcon'
import { AppTabView, AppTabPanel } from './AppTabView'

// O wrapper lê `t` para o piso de nome dos botões prev/next: sem o kit, o teste
// cairia no caminho "sem instância" do react-i18next.
vi.mock('react-i18next', async (importOriginal) => {
  const { mockUseTranslation } = await import('@shared/testing/i18n')
  return {
    ...(await importOriginal<typeof import('react-i18next')>()),
    useTranslation: mockUseTranslation(),
  }
})

// jsdom não faz layout (`clientWidth`/`scrollWidth` ficam 0), então o TabView
// do PrimeReact desabilita os dois lados e os botões prev/next nunca aparecem
// aqui — não é o que este teste prova, e é por isso que o piso de `aria-label`
// deles não tem catraca: o que se poderia afirmar em jsdom é a forma do objeto
// `pt`, não o rótulo na tela. O efeito observável de `scrollable` ter chegado ao
// componente é a classe `p-tabview-scrollable` na raiz (`tabview.cjs.js:156`).
function root(container: HTMLElement) {
  return container.querySelector('.p-tabview') as HTMLElement
}

describe('AppTabView', () => {
  // O default ficou de fora de propósito: a régua rolável foi medida numa tela
  // (a da turma) e ligá-la por padrão a estendia a quatro `ModuleTabs` que
  // ninguém mediu (Q-3 do review de 2026-08-24).
  it('não liga scrollable sozinho: quem mediu a tela é que pede', () => {
    const { container } = render(
      <AppTabView>
        <AppTabPanel header="Um">a</AppTabPanel>
        <AppTabPanel header="Dois">b</AppTabPanel>
      </AppTabView>,
    )

    expect(root(container).className).not.toContain('p-tabview-scrollable')
  })

  it('o sítio que pede recebe', () => {
    const { container } = render(
      <AppTabView scrollable>
        <AppTabPanel header="Um">a</AppTabPanel>
        <AppTabPanel header="Dois">b</AppTabPanel>
      </AppTabView>,
    )

    expect(root(container).className).toContain('p-tabview-scrollable')
  })

  /**
   * `...(pt ?? appTabViewPt)` apagava o default de quem passasse QUALQUER `pt`
   * (achado C3): um chamador que só quisesse ajustar o `nav` perdia o `p-0` do
   * `panelContainer` em silêncio. É a mesma família do Q-5 do review do item 8 —
   * e o remédio é o `mergePt`, que `AppDialog`, `AppDatePicker`, `AppDataTable`,
   * `AppFileUpload` e `AppPassword` já usam.
   */
  it('o `pt` do chamador funde com o default, não o substitui', () => {
    const { container } = render(
      <AppTabView pt={{ nav: { className: 'marca-do-chamador' } }}>
        <AppTabPanel header="Uno"><p>uno</p></AppTabPanel>
      </AppTabView>,
    )

    expect(container.querySelector('.marca-do-chamador')).not.toBeNull()
    expect(container.querySelector('.p-tabview-panels')?.className).toContain('p-0')
  })

  /**
   * jsdom não mede layout, então o Prime esconde prev/next. O teste dá largura
   * à barra (conteúdo maior que o visível) pelo protótipo e desfaz no `finally`,
   * para o botão da direita existir e o ícone interno dele poder ser lido.
   */
  it('usa ícone Phosphor no botão de rolar para a direita', () => {
    const scrollWidth = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'scrollWidth')
    const clientWidth = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'clientWidth')
    Object.defineProperty(HTMLElement.prototype, 'scrollWidth', { configurable: true, get: () => 500 })
    Object.defineProperty(HTMLElement.prototype, 'clientWidth', { configurable: true, get: () => 100 })
    try {
      const { container } = render(
        <AppTabView scrollable>
          <AppTabPanel header="Um">a</AppTabPanel>
          <AppTabPanel header="Dois">b</AppTabPanel>
        </AppTabView>,
      )

      const proximo = container.querySelector('.p-tabview-nav-next')
      expect(proximo).not.toBeNull()
      const svg = proximo?.querySelector('svg')
      expect(svg).not.toBeNull()
      expect(svg?.classList.contains('p-icon')).toBe(false)
    } finally {
      if (scrollWidth) Object.defineProperty(HTMLElement.prototype, 'scrollWidth', scrollWidth)
      if (clientWidth) Object.defineProperty(HTMLElement.prototype, 'clientWidth', clientWidth)
    }
  })

  /** Aba com ícone (D7 do bloco 68): inativa bold, ativa fill, o desenho vem do registro. */
  describe('ícone da aba', () => {
    const desenho = (weight: 'bold' | 'fill') =>
      render(<AppIcon name="student" weight={weight} size="md" />).container.querySelector('svg')?.innerHTML

    const montar = (props: { activeIndex?: number } = {}) =>
      render(
        <AppTabView {...props}>
          <AppTabPanel header="Alunos" icon="student">a</AppTabPanel>
          <AppTabPanel header="Redator" icon="redator">b</AppTabPanel>
        </AppTabView>,
      )

    it('aba com icon renderiza o glifo antes do rótulo', () => {
      montar()

      const aba = screen.getByRole('tab', { name: 'Alunos' })
      const filhos = Array.from(aba.children)
      const iconeAntes = filhos.findIndex((el) => el.tagName.toLowerCase() === 'svg')
      const rotulo = filhos.findIndex((el) => el.textContent === 'Alunos')
      expect(iconeAntes).toBeGreaterThanOrEqual(0)
      expect(iconeAntes).toBeLessThan(rotulo)
      expect(aba.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true')
    })

    it('aba ativa fill, inativa bold', () => {
      montar({ activeIndex: 1 })

      // Redator (índice 1) é a ativa; o desenho é de `redator`, então compara com o mesmo nome.
      const fill = render(<AppIcon name="redator" weight="fill" size="md" />).container.querySelector('svg')?.innerHTML
      const bold = render(<AppIcon name="student" weight="bold" size="md" />).container.querySelector('svg')?.innerHTML
      expect(screen.getByRole('tab', { name: 'Redator' }).querySelector('svg')?.innerHTML).toBe(fill)
      expect(screen.getByRole('tab', { name: 'Alunos' }).querySelector('svg')?.innerHTML).toBe(bold)
    })

    it('o ícone troca de peso quando a aba muda', () => {
      render(
        <AppTabView>
          <AppTabPanel header="Alunos" icon="student">a</AppTabPanel>
          <AppTabPanel header="Redator" icon="student">b</AppTabPanel>
        </AppTabView>,
      )
      const [um, dois] = screen.getAllByRole('tab')
      expect(um.querySelector('svg')?.innerHTML).toBe(desenho('fill'))
      expect(dois.querySelector('svg')?.innerHTML).toBe(desenho('bold'))

      fireEvent.click(dois)

      expect(um.querySelector('svg')?.innerHTML).toBe(desenho('bold'))
      expect(dois.querySelector('svg')?.innerHTML).toBe(desenho('fill'))
    })

    it('TabView ainda reconhece o wrapper como aba: o clique troca o painel', () => {
      montar()
      expect(screen.getAllByRole('tab')).toHaveLength(2)
      expect(screen.getByRole('tab', { name: 'Alunos' }).getAttribute('aria-selected')).toBe('true')

      fireEvent.click(screen.getByRole('tab', { name: 'Redator' }))

      expect(screen.getByRole('tab', { name: 'Redator' }).getAttribute('aria-selected')).toBe('true')
      expect(screen.getByRole('tab', { name: 'Alunos' }).getAttribute('aria-selected')).toBe('false')
    })

    /** `{podeVer && <AppTabPanel/>}` deixa um `false` na lista; o Prime conta o buraco no
     * índice (`Children.map`), e a `AdministracionPage` depende disso. Reescrever os filhos
     * com `Children.map` o descartava e deslocava o `activeIndex` em silêncio. */
    it('um buraco na lista de abas segue contando no índice', () => {
      render(
        <AppTabView activeIndex={2}>
          <AppTabPanel header="Uno" icon="student">a</AppTabPanel>
          {false}
          <AppTabPanel header="Tres" icon="redator">c</AppTabPanel>
        </AppTabView>,
      )

      expect(screen.getByRole('tab', { name: 'Tres' }).getAttribute('aria-selected')).toBe('true')
      expect(screen.getByRole('tab', { name: 'Uno' }).getAttribute('aria-selected')).toBe('false')
    })

    it('aba sem icon segue sem glifo', () => {
      render(
        <AppTabView>
          <AppTabPanel header="Uno">a</AppTabPanel>
        </AppTabView>,
      )

      expect(screen.getByRole('tab', { name: 'Uno' }).querySelector('svg')).toBeNull()
    })
  })
})

describe('AppTabView — peso das setas de rolagem', () => {
  it('as setas são clicáveis, então renderizam o glifo bold (§7.5), não o regular', () => {
    const { container } = render(
      <AppTabView scrollable>
        <AppTabPanel header="Um">a</AppTabPanel>
        <AppTabPanel header="Dois">b</AppTabPanel>
      </AppTabView>,
    )

    const caminho = (el: Element | null) => el?.querySelector('path')?.getAttribute('d')
    const glifo = (name: 'chevronLeft' | 'chevronRight', weight: 'bold' | 'regular') =>
      caminho(render(<AppIcon name={name} weight={weight} />).container)
    const direita = container.querySelector('.p-tabview-nav-next')
    expect(direita).not.toBeNull()
    expect(caminho(direita)).toBe(glifo('chevronRight', 'bold'))
    expect(caminho(direita)).not.toBe(glifo('chevronRight', 'regular'))
  })
})
