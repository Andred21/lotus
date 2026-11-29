import { beforeAll, describe, expect, it, vi } from 'vitest'
import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { api } from '@shared/api/axios'
import { renderWithProviders } from '@shared/testing/providers'
import { registerPrimeLocales } from '@shared/config/primeLocale'
import type { CertificateData, EmissionPanelTurmaData } from '@shared/types/generated'
import { EmissionPanel } from './EmissionPanel'

/** Hook REAL (como em `EmissionPanel.back.test.tsx`): o que se prova é o
 * visualizador aberto pelo `Ver` de uma linha já emitida e depois revogada, pelo
 * caminho da Emissão. `t` devolve a chave, exceto o título, que leva o código. */
vi.mock('react-i18next', async (importOriginal) => {
  const { mockUseTranslation } = await import('@shared/testing/i18n')
  return {
    ...(await importOriginal<typeof import('react-i18next')>()),
    useTranslation: mockUseTranslation({
      t: (key, opts) => (key === 'certificate.dialogTitle' ? `Certificado ${opts?.code}` : key),
    }),
  }
})

vi.mock('@shared/api/axios', () => ({
  api: { get: vi.fn(), post: vi.fn() },
}))

beforeAll(registerPrimeLocales)

const TURMA = {
  turma_id: 5, quote_code: 'Scap 190 - R1', course_name: 'Alta tensión', client_name: 'Enel', end_date: '2026-10-12',
  emission_blocked: null, manager_signature_missing: false, redatores: [],
  enrollments: [
    {
      enrollment_id: 10, student_name: 'Ana Torres', student_rut: '11.111.111-1', approval_status: 'aprobado',
      attendance_pct: '90', nota_final: '6.5', certificate: { id: 1, codigo: 'LOT-2026-1001', status: 'revocado' },
      student_photo_url: null,
    },
    {
      enrollment_id: 11, student_name: 'Beto Rojas', student_rut: '22.222.222-2', approval_status: 'aprobado',
      attendance_pct: '90', nota_final: '6.0', certificate: null, student_photo_url: null,
    },
  ],
} as unknown as EmissionPanelTurmaData

const REVOGADO = {
  id: 1, codigo: 'LOT-2026-1001', valido_ate: null, display_status: 'revocado',
  created_at: '2026-11-20T10:00:00Z', revoked_at: '2026-11-25T10:00:00Z', revocation_reason: 'Error de emisión',
  snapshot: { aluno: { name: 'Ana Torres', rut: '11.111.111-1' }, curso: { name: 'Alta tensión' } },
} as unknown as CertificateData

describe('EmissionPanel — ver o certificado de uma linha já emitida e depois revogada', () => {
  it('abre "Certificado {código}" com o estado revogado, a data e o motivo', async () => {
    vi.mocked(api.get).mockImplementation((url: string) =>
      Promise.resolve({ data: url === '/api/certificates/1' ? REVOGADO : [TURMA] }),
    )
    renderWithProviders(<EmissionPanel />)

    fireEvent.click(await screen.findByRole('button', { name: /Scap 190 - R1/ }))
    fireEvent.click(await screen.findByRole('button', { name: 'certificate.view' }))

    await waitFor(() =>
      expect(document.querySelector('.p-dialog-title')?.textContent).toBe('Certificado LOT-2026-1001'),
    )
    const corpo = within(document.querySelector<HTMLElement>('.p-dialog-content')!)
    expect(corpo.getByText('certificate.status.revocado').closest('.p-tag')).toBeTruthy()
    // O `FormField readOnly` não liga a label a um controle: o valor é o `span` irmão dela.
    const valorDe = (rotulo: string) =>
      corpo.getByText(rotulo).closest('.block')?.querySelector('span.block')?.textContent
    expect(valorDe('certificate.fieldRevokedAt')).toMatch(/2026/)
    expect(valorDe('certificate.revokeReason')).toBe('Error de emisión')
    expect(
      within(document.querySelector<HTMLElement>('.p-dialog-footer')!).getByRole('button', {
        name: 'certificate.downloadPdf',
      }),
    ).toBeTruthy()
  })
})
