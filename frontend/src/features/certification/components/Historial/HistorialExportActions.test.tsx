import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { AppButton } from '@shared/ui'
import { HistorialExportActions } from './HistorialExportActions'

vi.mock('react-i18next', async (importOriginal) => {
  const { mockUseTranslation } = await import('@shared/testing/i18n')
  return { ...(await importOriginal<typeof import('react-i18next')>()), useTranslation: mockUseTranslation() }
})

// O botão fala do hook só pelo `open` e pelo motivo do ZIP: o ícone não depende deles.
vi.mock('../../hooks/useCertificateExport', () => ({
  useCertificateExport: () => ({ open: vi.fn(), zipDisabledReason: null, format: null }),
}))

/** D16, §6.7: o botão que entrega um arquivo mostra o ícone do FORMATO, não o do verbo. */
describe('HistorialExportActions — ícone do formato', () => {
  const desenhoDoBotao = (icon: 'fileZip' | 'package' | 'fileSheet') =>
    render(<AppButton label="x" icon={icon} variant="secondary" />).container.querySelector('button svg')?.innerHTML

  it('o ZIP leva o arquivo compactado, e a planilha o arquivo de planilha', () => {
    render(<HistorialExportActions filters={{ quote_id: 1 }} />)

    const zip = screen.getByRole('button', { name: 'certificate.exportZip' })
    const planilha = screen.getByRole('button', { name: 'certificate.exportPlanilla' })

    expect(zip.querySelector('svg')?.innerHTML).toBe(desenhoDoBotao('fileZip'))
    expect(zip.querySelector('svg')?.innerHTML).not.toBe(desenhoDoBotao('package'))
    expect(planilha.querySelector('svg')?.innerHTML).toBe(desenhoDoBotao('fileSheet'))
  })

  it('o ícone do ZIP não leva cor de tipo, e o da planilha leva', () => {
    render(<HistorialExportActions filters={{ quote_id: 1 }} />)

    expect(screen.getByRole('button', { name: 'certificate.exportZip' }).querySelector('svg')?.getAttribute('style') ?? '')
      .not.toContain('--file-')
    expect(screen.getByRole('button', { name: 'certificate.exportPlanilla' }).querySelector('svg')?.getAttribute('style'))
      .toContain('var(--file-sheet)')
  })
})
