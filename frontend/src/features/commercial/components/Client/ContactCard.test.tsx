import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import type { ClientContactData } from '@shared/types/generated'
import { ContactCard } from './ContactCard'

vi.mock('react-i18next', async (importOriginal) => {
  const { mockUseTranslation } = await import('@shared/testing/i18n')
  return {
    ...(await importOriginal<typeof import('react-i18next')>()),
    useTranslation: mockUseTranslation(),
  }
})

const CONTATO = { name: 'Ana', email: '', phone: '', is_primary: false } as unknown as ClientContactData

const montar = (isLast: boolean) =>
  render(
    <ContactCard
      contact={CONTATO}
      index={0}
      readOnly={false}
      isLast={isLast}
      onPatch={() => {}}
      onSetPrimary={() => {}}
      onRemove={() => {}}
    />,
  )

/** Bloco 68, §6.3: o excluir do contato é perigo e diz o próprio rótulo na dica. */
describe('ContactCard — remover contato', () => {
  it('é perigo e mostra o próprio rótulo como dica, à esquerda', async () => {
    montar(false)

    const botao = screen.getByRole('button', { name: 'client.removeContact' })
    expect(botao.className).toContain('p-button-danger')

    fireEvent.mouseEnter(botao)
    const dica = await waitFor(() => {
      const el = document.querySelector<HTMLElement>('.p-tooltip')
      expect(el).not.toBeNull()
      return el!
    })
    expect(dica.textContent).toBe('client.removeContact')
    expect(dica.className).toContain('p-tooltip-left')
  })

  it('o último contato segue apagado e explica o porquê pelo invólucro', () => {
    montar(true)

    const botao = screen.getByRole('button', { name: 'client.removeContact' })
    expect((botao as HTMLButtonElement).disabled).toBe(true)
    expect(botao.parentElement?.getAttribute('title')).toBe('client.lastContactHint')
  })
})
