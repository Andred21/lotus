import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import type { EmissionPanelTurmaData } from '@shared/types/generated'
import { RedatorFirmaWarning } from './EmissionWarnings'

vi.mock('react-i18next', async (importOriginal) => {
  const { mockUseTranslation } = await import('@shared/testing/i18n')
  return {
    ...(await importOriginal<typeof import('react-i18next')>()),
    useTranslation: mockUseTranslation(),
  }
})

const turma = (hasFirma: boolean) =>
  ({ redatores: [{ redator_id: 7, name: 'María Relatora', has_firma: hasFirma }] }) as unknown as EmissionPanelTurmaData

/** Leitor de tela só anuncia região viva que já existia: o contêiner precisa
 * estar no DOM ANTES de o aviso entrar, senão a troca de redator passa calada. */
describe('RedatorFirmaWarning — a região viva', () => {
  it('sem aviso a região está montada e vazia', () => {
    const { container, rerender } = render(<RedatorFirmaWarning turma={turma(true)} redatorId={7} />)
    const regiao = container.querySelector('[aria-live="polite"]')

    expect(regiao).toBeTruthy()
    expect(regiao?.textContent).toBe('')

    rerender(<RedatorFirmaWarning turma={turma(true)} redatorId={null} />)
    expect(container.querySelector('[aria-live="polite"]')).toBe(regiao)
  })

  it('o aviso entra DENTRO da mesma região, que não é remontada', () => {
    const { container, rerender } = render(<RedatorFirmaWarning turma={turma(false)} redatorId={null} />)
    const regiao = container.querySelector('[aria-live="polite"]') as HTMLElement

    rerender(<RedatorFirmaWarning turma={turma(false)} redatorId={7} />)

    expect(container.querySelector('[aria-live="polite"]')).toBe(regiao)
    expect(regiao.contains(screen.getByText('certificate.warnings.redatorWithoutFirma'))).toBe(true)
  })

  it('uma região anunciada só: o wrapper é aria-live e não role=status', () => {
    const { container } = render(<RedatorFirmaWarning turma={turma(false)} redatorId={7} />)

    expect(container.querySelectorAll('[role="status"]')).toHaveLength(1)
    expect(container.querySelector('[aria-live="polite"]')?.getAttribute('role')).toBeNull()
  })
})
