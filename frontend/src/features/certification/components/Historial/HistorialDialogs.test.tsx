import { describe, expect, it, vi } from 'vitest'
import { fireEvent, screen } from '@testing-library/react'
import { renderWithProviders } from '@shared/testing/providers'
import type { CertificateData } from '@shared/types/generated'
import type { useHistorial } from '../../hooks/useHistorial'
import { HistorialDialogs } from './HistorialDialogs'

vi.mock('react-i18next', async (importOriginal) => {
  const { mockUseTranslation } = await import('@shared/testing/i18n')
  return {
    ...(await importOriginal<typeof import('react-i18next')>()),
    useTranslation: mockUseTranslation(),
  }
})

const toast = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }))
vi.mock('@shared/hooks', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@shared/hooks')>()),
  useToast: () => toast,
}))

vi.mock('../../api/certificatesApi', () => ({
  useRevokeCertificate: () => ({
    mutate: (_vars: unknown, o?: { onSuccess?: () => void }) => o?.onSuccess?.(),
    isPending: false,
    error: null,
  }),
}))

const CERTIFICADO = {
  id: 1,
  codigo: 'LOT-2026-1001',
  snapshot: { aluno: { name: 'Ana Torres' } },
} as unknown as CertificateData

describe('HistorialDialogs — revogar (C-5)', () => {
  it('revogar mostra toast e fecha o diálogo', () => {
    const setRevoking = vi.fn()
    const h = {
      viewingCertificateId: null,
      revoking: CERTIFICADO,
      setRevoking,
      reissuing: null,
    } as unknown as ReturnType<typeof useHistorial>
    renderWithProviders(<HistorialDialogs h={h} />)

    fireEvent.change(screen.getByLabelText('certificate.revokeReason'), { target: { value: 'Error de emisión' } })
    fireEvent.click(screen.getByRole('button', { name: 'certificate.revokeConfirm' }))

    expect(toast.success).toHaveBeenCalledWith('certificate.revokedToast')
    expect(setRevoking).toHaveBeenCalledWith(null)
  })
})

describe('HistorialDialogs — ver', () => {
  it('abre o visualizador único, com a identidade do certificado em cima e o estado embaixo', () => {
    const visto = {
      ...CERTIFICADO,
      display_status: 'revocado',
      valido_ate: null,
      revoked_at: '2026-11-25T10:00:00Z',
      revocation_reason: 'Error de emisión',
      created_at: '2026-11-20T10:00:00Z',
      snapshot: { aluno: { name: 'Ana Torres', rut: '11.111.111-1' }, curso: { name: 'Alta tensión' } },
    } as unknown as CertificateData
    const h = {
      viewingCertificateId: 1,
      viewingCertificate: visto,
      viewingCertificateLoading: false,
      viewingCertificateError: null,
      reloadViewingCertificate: () => {},
      setViewingCertificateId: vi.fn(),
      revoking: null,
      reissuing: null,
    } as unknown as ReturnType<typeof useHistorial>
    renderWithProviders(<HistorialDialogs h={h} />)

    expect(document.querySelector('.p-dialog-title')?.textContent).toBe('certificate.dialogTitle')
    expect(screen.getByText('LOT-2026-1001')).toBeTruthy()
    expect(screen.getByText('certificate.status.revocado')).toBeTruthy()
  })
})
