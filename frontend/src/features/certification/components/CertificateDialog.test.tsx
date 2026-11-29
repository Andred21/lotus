import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, screen, within } from '@testing-library/react'
import { renderWithProviders } from '@shared/testing/providers'
import type { CertificateData } from '@shared/types/generated'
import { CertificateDialog } from './CertificateDialog'

/**
 * `t` devolve a própria chave, exceto o título, que carrega o código: é o
 * código no título que a Review Focus 4 mede. O texto traduzido é assunto do
 * `parity.test.ts`.
 */
vi.mock('react-i18next', async (importOriginal) => {
  const { mockUseTranslation } = await import('@shared/testing/i18n')
  return {
    ...(await importOriginal<typeof import('react-i18next')>()),
    useTranslation: mockUseTranslation({
      t: (key, opts) => (key === 'certificate.dialogTitle' ? `Certificado ${opts?.code}` : key),
    }),
  }
})

const pdf = vi.hoisted(() => ({
  open: vi.fn(),
  state: { pending: false, popupBlocked: false, message: null as string | null },
}))
vi.mock('../hooks/useCertificatePdfOpener', () => ({
  useCertificatePdfOpener: () => ({ open: pdf.open, ...pdf.state }),
}))

const VIGENTE = {
  id: 1,
  codigo: 'LOT-2026-1001',
  valido_ate: null,
  revoked_at: null,
  revocation_reason: null,
  display_status: 'vigente',
  created_at: '2026-11-20T10:00:00Z',
  snapshot: { aluno: { name: 'Ana Torres', rut: '11.111.111-1' }, curso: { name: 'Alta tensión' } },
} as unknown as CertificateData

const REVOGADO = {
  ...VIGENTE,
  display_status: 'revocado',
  revoked_at: '2026-11-25T10:00:00Z',
  revocation_reason: 'Error de emisión',
} as CertificateData

function montar(over: Partial<React.ComponentProps<typeof CertificateDialog>> = {}) {
  return renderWithProviders(
    <CertificateDialog
      certificateId={1}
      certificate={VIGENTE}
      loading={false}
      error={null}
      onRetry={() => {}}
      onHide={() => {}}
      {...over}
    />,
  )
}

const noRodape = () => within(document.querySelector<HTMLElement>('.p-dialog-footer')!)
const noCorpo = () => within(document.querySelector<HTMLElement>('.p-dialog-content')!)

/** Valor de um campo só-leitura: o `FormField readOnly` não liga a label a um
 * controle, o valor é o `span` irmão dela. */
const valorDe = (rotulo: string) =>
  screen.getByText(rotulo).closest('.block')?.querySelector('span.block')?.textContent

beforeEach(() => {
  pdf.open.mockReset()
  pdf.state = { pending: false, popupBlocked: false, message: null }
})

describe('CertificateDialog — o visualizador único', () => {
  it('título com o código; cartão do folio em cima; RUT, vigência e estado embaixo; aluno e curso não repetem nos campos', () => {
    montar()

    expect(document.querySelector('.p-dialog-title')?.textContent).toBe('Certificado LOT-2026-1001')
    const corpo = noCorpo()
    // Cartão: folio, aluno e curso uma vez cada.
    expect(corpo.getByText('LOT-2026-1001')).toBeTruthy()
    expect(corpo.getAllByText('Ana Torres')).toHaveLength(1)
    expect(corpo.getAllByText('Alta tensión')).toHaveLength(1)
    // Campos só-leitura: RUT, vigência e estado.
    expect(valorDe('certificate.fieldRut')).toBe('11.111.111-1')
    expect(valorDe('certificate.fieldVigencia')).toBe('certificate.vigenciaIndefinida')
    expect(corpo.getByText('certificate.fieldEstado')).toBeTruthy()
    expect(corpo.getByText('certificate.status.vigente')).toBeTruthy()
    // Aluno e curso saíram dos campos.
    expect(corpo.queryByText('certificate.fieldAlumno')).toBeNull()
    expect(corpo.queryByText('certificate.fieldCurso')).toBeNull()
    // Cartão em cima, campos embaixo.
    const folio = corpo.getByText('LOT-2026-1001')
    const rut = corpo.getByText('certificate.fieldRut')
    expect(folio.compareDocumentPosition(rut) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('revogado: tag de estado revogado, data e motivo, sob o mesmo título', () => {
    montar({ certificate: REVOGADO })

    expect(document.querySelector('.p-dialog-title')?.textContent).toBe('Certificado LOT-2026-1001')
    expect(noCorpo().getByText('certificate.status.revocado').closest('.p-tag')).toBeTruthy()
    expect(valorDe('certificate.fieldRevokedAt')).toMatch(/2026/)
    expect(valorDe('certificate.revokeReason')).toBe('Error de emisión')
  })

  it('vigente não mostra data nem motivo de revogação', () => {
    montar()

    expect(noCorpo().queryByText('certificate.fieldRevokedAt')).toBeNull()
    expect(noCorpo().queryByText('certificate.revokeReason')).toBeNull()
  })

  it('md; rodapé com Cerrar e Descargar PDF primário com ícone de download', () => {
    montar()

    expect(document.querySelector('.p-dialog')?.className).toMatch(/lotus-dialog/)
    const baixar = noRodape().getByRole('button', { name: 'certificate.downloadPdf' })
    expect(baixar.className).toContain('lotus-btn-primary')
    expect(baixar.querySelector('svg')).toBeTruthy()
    expect(noRodape().getByRole('button', { name: 'common.close' })).toBeTruthy()
    fireEvent.click(baixar)
    expect(pdf.open).toHaveBeenCalledTimes(1)
  })

  it('busy com pdf.pending: X, saída e primário travados', () => {
    pdf.state.pending = true
    montar()

    expect(document.querySelector('.p-dialog-header-close')).toBeNull()
    expect((noRodape().getByRole('button', { name: 'common.close' }) as HTMLButtonElement).disabled).toBe(true)
    expect((noRodape().getByRole('button', { name: 'certificate.downloadPdf' }) as HTMLButtonElement).disabled).toBe(
      true,
    )
  })
})
