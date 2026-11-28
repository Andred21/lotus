import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import type { RedatorData } from '@shared/types/generated'
import { RedatorCard } from './RedatorCard'

vi.mock('react-i18next', async (importOriginal) => {
  const { mockUseTranslation } = await import('@shared/testing/i18n')
  return {
    ...(await importOriginal<typeof import('react-i18next')>()),
    useTranslation: mockUseTranslation(),
  }
})

const REDATOR = {
  id: 7, name: 'Ana Silva', rut: '12.345.678-5', photo_url: null, documents: [], course_ids: [],
} as unknown as RedatorData

describe('RedatorCard — célula de identidade e controle interativo', () => {
  /** Com `onToggle` o card inteiro é um `<button aria-pressed>`: nada focável
   * ou com papel próprio pode morar dentro dele. */
  it('selecionável: o botão não carrega filho focável nem grupo', () => {
    render(<RedatorCard redator={REDATOR} selected={false} onToggle={() => {}} />)

    const botao = screen.getByRole('button', { name: /Ana Silva/ })
    expect(botao.getAttribute('aria-pressed')).toBe('false')
    expect(botao.querySelector('[tabindex]')).toBeNull()
    expect(botao.querySelector('[role="group"]')).toBeNull()
  })

  it('somente leitura: o nome truncado segue acessível por foco', () => {
    render(<RedatorCard redator={REDATOR} />)

    expect(screen.getByRole('group', { name: 'Ana Silva' }).tabIndex).toBe(0)
  })
})

/** A dica do Prime abre no `mouseEnter` do botão; o texto é o do próprio rótulo. */
const dicaAoPassar = async (botao: HTMLElement) => {
  fireEvent.mouseEnter(botao)
  return waitFor(() => {
    const el = document.querySelector<HTMLElement>('.p-tooltip')
    expect(el).not.toBeNull()
    return el!
  })
}

describe('RedatorCard — dica do ver (bloco 68, §6.3)', () => {
  it('o ver mostra o próprio rótulo como dica, à esquerda', async () => {
    render(<RedatorCard redator={REDATOR} onView={() => {}} />)

    const dica = await dicaAoPassar(screen.getByRole('button', { name: 'common.view' }))

    expect(dica.textContent).toBe('common.view')
    expect(dica.className).toContain('p-tooltip-left')
  })
})
