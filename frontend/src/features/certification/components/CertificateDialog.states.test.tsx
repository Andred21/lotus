import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, screen, within } from '@testing-library/react'
import { renderWithProviders } from '@shared/testing/providers'
import type { ProblemDetails } from '@shared/api/axios'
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

const CORROMPIDO: ProblemDetails = {
  type: 'https://lotus.cl/errors/server',
  title: 'Erro interno',
  status: 500,
  detail:
    'El certificado LOT-2026-1001 no puede presentarse: su documento congelado no tiene los campos aluno.name, curso.name.',
  instance: '/api/certificates/1',
}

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


beforeEach(() => {
  pdf.open.mockReset()
  pdf.state = { pending: false, popupBlocked: false, message: null }
})

describe('CertificateDialog — PDF, carga e erro', () => {
  it('popup bloqueado e erro do PDF sobem em FormErrorBanner', () => {
    pdf.state.popupBlocked = true
    const { unmount } = montar()
    expect(screen.getByRole('alert').textContent).toBe('certificate.popupBlocked')
    unmount()

    pdf.state = { pending: false, popupBlocked: false, message: 'Falha ao gerar o PDF' }
    montar()
    expect(screen.getByRole('alert').textContent).toBe('Falha ao gerar o PDF')
  })

  it('carregando: esqueleto, sem Descargar PDF, só Cerrar no rodapé', () => {
    montar({ certificate: null, loading: true })

    expect(noRodape().queryByRole('button', { name: 'certificate.downloadPdf' })).toBeNull()
    expect(noRodape().getByRole('button', { name: 'common.close' })).toBeTruthy()
  })

  it('erro de carga: AppErrorState com retry, sem Descargar PDF', () => {
    const onRetry = vi.fn()
    montar({ certificate: null, error: CORROMPIDO, onRetry })

    fireEvent.click(screen.getByRole('button', { name: 'common.retry' }))
    expect(onRetry).toHaveBeenCalledTimes(1)
    expect(noRodape().queryByRole('button', { name: 'certificate.downloadPdf' })).toBeNull()
  })

  /**
   * A D8 da spec de certificação: este é o ÚNICO lugar que imprime o `detail`
   * cru do servidor, para o suporte descobrir QUAIS campos do snapshot faltam.
   * Agora vale para os dois caminhos (Emissão e Histórico), porque os dois
   * leem o mesmo `GET /api/certificates/{id}`. Sem este caso, trocar a linha
   * por `screenDetail` passaria verde e a D8 morreria em silêncio.
   */
  it('a exceção D8: o diálogo IMPRIME os campos que faltam', () => {
    montar({ certificate: null, error: CORROMPIDO })

    expect(screen.getByText(/aluno\.name/)).toBeTruthy()
  })
})
