import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { LanguageMenu } from './LanguageMenu'

// Fábrica única (rule frontend-fsliced.md, seção shared/testing/): mock parcial
// à mão ({ t }) estoura assim que um componente lê `i18n.language` — é
// exatamente o que o LanguageMenu faz para calcular `current`.
vi.mock('react-i18next', async (importOriginal) => {
  const { mockUseTranslation } = await import('@shared/testing/i18n')
  return {
    ...(await importOriginal<typeof import('react-i18next')>()),
    useTranslation: mockUseTranslation({ language: 'en' }),
  }
})

// O menu é popup: só existe no DOM depois de abrir. Sob o mock, `t` devolve a
// CHAVE — o aria-label do botão sai como `common.language: EN` (chave + rótulo
// visível), não como texto traduzido.
const abrirMenu = () => {
  fireEvent.click(screen.getByLabelText('common.language: EN'))
}

describe('LanguageMenu', () => {
  it('o gatilho do idioma é secondary: sem tinta do shell e sem classe dark:', () => {
    render(<LanguageMenu />)

    const gatilho = screen.getByLabelText('common.language: EN')
    expect(gatilho.className).toContain('lotus-btn-secondary')
    expect(gatilho.className).not.toContain('--shell-ink')
    expect(gatilho.className).not.toContain('dark:')
  })

  it('UI-05: marca o idioma ATIVO (EN) com aria-current e classe visual — e só ele', () => {
    render(<LanguageMenu />)
    abrirMenu()

    // `getAllByRole('menuitem')` do RTL não serve aqui: o popup do Prime abre
    // sob `CSSTransition`, e em jsdom (sem rAF/transitionend reais) o nó fica
    // `display: none` além do fim do teste — RTL filtra por acessibilidade e
    // não acha nada, mesmo com os <li role="menuitem"> presentes no DOM (visto
    // na 1ª rodada desta catraca). Query direta no DOM, como o
    // `AppDropdown.test.tsx` vizinho já faz para o mesmo tipo de painel.
    //
    // Os rótulos ES/PT/EN não vêm do `t` (mock): vêm de SUPPORTED_LANGUAGES,
    // então aparecem literais no DOM.
    const porRotulo = (label: string) => {
      const rotulo = Array.from(document.querySelectorAll<HTMLElement>('.p-menuitem-text')).find(
        (span) => span.textContent === label,
      )
      return rotulo?.closest('li[role="menuitem"]')
    }

    const en = porRotulo('EN')
    const es = porRotulo('ES')
    const pt = porRotulo('PT')

    expect(en).toBeTruthy()
    expect(es).toBeTruthy()
    expect(pt).toBeTruthy()

    // 1) aria-current só no item ativo (EN) — o `role="menuitem"` está no
    // <li>, não no <a> (medido no DOM real do Prime 10.9.8).
    expect(en?.getAttribute('aria-current')).toBe('true')
    expect(es?.getAttribute('aria-current')).toBeNull()
    expect(pt?.getAttribute('aria-current')).toBeNull()

    // 2) marca visual só no item ativo. `p-highlight` é a classe que o tema
    // gerado já pinta como "selecionado"; quem a crava é a tela, porque o
    // `Menu` do Prime não tem estado de seleção. `p-focus` — que o Prime crava
    // sempre no PRIMEIRO item ao abrir — não é o que decide isto.
    expect(en?.className).toContain('p-highlight')
    expect(es?.className).not.toContain('p-highlight')
    expect(pt?.className).not.toContain('p-highlight')
  })

  it('bandeira é imagem local, não classe fi', () => {
    const { container } = render(<LanguageMenu />)

    // Gatilho: a bandeira do idioma atual (EN) é um <img> decorativo.
    const gatilho = screen.getByLabelText('common.language: EN')
    expect(gatilho.querySelector('img')).toBeTruthy()
    expect(gatilho.querySelector('img')?.getAttribute('alt')).toBe('')

    // Itens do popup: uma imagem por idioma, e nada de `.fi` em lugar nenhum
    // (a classe vinha do CSS inteiro do flag-icons, que o app deixou de carregar).
    abrirMenu()
    const itens = document.querySelectorAll('li[role="menuitem"]')
    expect(itens).toHaveLength(3)
    itens.forEach((li) => expect(li.querySelector('img')).toBeTruthy())
    expect(container.querySelector('.fi')).toBeNull()
    expect(document.querySelector('.fi')).toBeNull()
  })

  /** WCAG 2.5.3 (A-9): o nome acessível contém o texto visível do botão. Sob o
   * mock em `en`, o botão mostra "EN" e o `t` devolve a chave. */
  it('nome acessível do idioma contém o rótulo visível', () => {
    render(<LanguageMenu />)

    expect(screen.getByRole('button', { name: /EN/ })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'common.language: EN' })).toBeTruthy()
  })
})
