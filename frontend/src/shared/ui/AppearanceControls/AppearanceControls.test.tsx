import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { useUiStore } from '@shared/stores/uiStore'
import { AppearanceControls } from './AppearanceControls'

vi.mock('react-i18next', async (importOriginal) => {
  const { mockUseTranslation } = await import('@shared/testing/i18n')
  return {
    ...(await importOriginal<typeof import('react-i18next')>()),
    useTranslation: mockUseTranslation({ language: 'en' }),
  }
})

/** Bloco 68, §6.4: idioma e tema são `secondary` no topo e no login. Quem dá a versão
 * translúcida no topo é o escopo navy (`lotus-navy` no `Header`), não uma variante. */
describe('AppearanceControls', () => {
  it('idioma e tema usam secondary no topo e no login', () => {
    const { unmount } = render(<AppearanceControls />)
    const toggle = screen.getByLabelText('common.toggleTheme')
    const idioma = screen.getByRole('button', { name: /common\.language/ })

    for (const botao of [toggle, idioma]) {
      expect(botao.className).toContain('lotus-btn-secondary')
      expect(botao.className).not.toContain('--shell-ink')
      expect(botao.className).not.toContain('dark:')
    }
    unmount()
  })

  it('o toggle de tema é só-ícone e o idioma leva rótulo', () => {
    render(<AppearanceControls />)

    expect(screen.getByLabelText('common.toggleTheme').className).toContain('p-button-icon-only')
    expect(screen.getByRole('button', { name: /common\.language/ }).className).not.toContain('p-button-icon-only')
  })

  /** §7.4: ao lado do só-ícone quadrado, o gatilho de idioma (com rótulo) tem a MESMA altura, e
   * a lê da variável do só-ícone em vez de repetir o número. Em jsdom não há layout; o que
   * se guarda é a classe que a garante. */
  it('o idioma tem a altura do só-ícone, lida da mesma variável', () => {
    render(<AppearanceControls />)

    expect(screen.getByRole('button', { name: /common\.language/ }).className).toContain('h-(--btn-icon-size)')
  })

  it('toggle de tema expõe aria-pressed', () => {
    useUiStore.setState({ theme: 'light' })
    const { rerender } = render(<AppearanceControls />)
    expect(screen.getByLabelText('common.toggleTheme').getAttribute('aria-pressed')).toBe('false')

    useUiStore.setState({ theme: 'dark' })
    rerender(<AppearanceControls />)
    expect(screen.getByLabelText('common.toggleTheme').getAttribute('aria-pressed')).toBe('true')
  })
})
