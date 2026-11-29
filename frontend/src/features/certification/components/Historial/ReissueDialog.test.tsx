import { describe, expect, it, vi } from 'vitest'
import { fireEvent, screen, within } from '@testing-library/react'
import { renderWithProviders } from '@shared/testing/providers'
import type { ProblemDetails } from '@shared/api/axios'
import type { EmissionPanelEnrollmentData, EmissionPanelTurmaData } from '@shared/types/generated'
import type { ReissueTarget } from '../../hooks/useHistorial'
import { ReissueDialog } from './ReissueDialog'

vi.mock('react-i18next', async (importOriginal) => {
  const { mockUseTranslation } = await import('@shared/testing/i18n')
  return {
    ...(await importOriginal<typeof import('react-i18next')>()),
    useTranslation: mockUseTranslation(),
  }
})

vi.mock('../../api/certificatesApi', () => ({
  useIssueCertificate: () => ({ mutate: vi.fn(), isPending: false, error: null }),
}))

const ALUNO: EmissionPanelEnrollmentData = {
  enrollment_id: 10, student_name: 'Ana Torres', student_rut: '11.111.111-1', approval_status: 'aprobado',
  attendance_pct: '90', nota_final: '6.5', certificate: null, student_photo_url: null,
}

const turma = (blocked: EmissionPanelTurmaData['emission_blocked']): EmissionPanelTurmaData => ({
  turma_id: 1, quote_code: 'Scap 1 - R1', course_name: 'Alta tensión', client_name: 'Enel', end_date: '2026-07-24',
  emission_blocked: blocked, enrollments: [ALUNO], manager_signature_missing: false,
  redatores: [{ redator_id: 1, name: 'Relator 1', has_firma: true }],
})

const alvo = (blocked: EmissionPanelTurmaData['emission_blocked'] = null): ReissueTarget => ({
  enrollment: ALUNO,
  turma: turma(blocked),
})

const ERRO: ProblemDetails = { type: 'x', title: 'Erro', status: 500, detail: 'falhou', instance: '/api/certificates/panel' }

function montar(over: Partial<React.ComponentProps<typeof ReissueDialog>> = {}) {
  const onHide = vi.fn()
  renderWithProviders(
    <ReissueDialog
      target={alvo()}
      panelLoading={false}
      panelError={null}
      onRetryPanel={() => Promise.resolve()}
      onHide={onHide}
      onIssued={() => {}}
      {...over}
    />,
  )
  return onHide
}

const dialogo = () => document.querySelector<HTMLElement>('.p-dialog')!
const noRodape = () => within(document.querySelector<HTMLElement>('.p-dialog-footer')!)

/** Larguras do `appDialogPt`: o `xs` é o da confirmação que vem depois, para a
 * moldura não pular entre os ramos. */
const XS = /max-w-\[28rem\]/

describe('ReissueDialog — os ramos que precedem a confirmação', () => {
  it('carregando: xs, com rodapé Cerrar', () => {
    const onHide = montar({ panelLoading: true, target: null })

    expect(dialogo().className).toMatch(XS)
    fireEvent.click(noRodape().getByRole('button', { name: 'common.close' }))
    expect(onHide).toHaveBeenCalledTimes(1)
  })

  it('erro: xs, com repetir e rodapé Cerrar', () => {
    const retry = vi.fn(() => Promise.resolve())
    montar({ panelError: ERRO, target: null, onRetryPanel: retry })

    expect(dialogo().className).toMatch(XS)
    fireEvent.click(screen.getByRole('button', { name: 'common.retry' }))
    expect(retry).toHaveBeenCalledTimes(1)
    expect(noRodape().getByRole('button', { name: 'common.close' })).toBeTruthy()
  })

  it('bloqueado: xs, aviso em FormWarningBanner e rodapé só com Cerrar', () => {
    montar({ target: alvo('sin_redactor') })

    expect(dialogo().className).toMatch(XS)
    const aviso = screen.getByText('certificate.blocked.sin_redactor')
    expect(aviso.getAttribute('role')).toBe('status')
    expect(aviso.closest('.p-tag')).toBeNull()
    expect(noRodape().getByRole('button', { name: 'common.close' })).toBeTruthy()
  })

  it('turma que sumiu do painel: aviso de indisponível', () => {
    montar({ target: null })

    expect(screen.getByText('certificate.reissueUnavailable').getAttribute('role')).toBe('status')
  })

  it('ramo ok: abre a confirmação com o título de reemissão', () => {
    montar()

    expect(document.querySelector('.p-dialog-title')?.textContent).toContain('certificate.reissueConfirmTitle')
    expect(screen.queryByText('certificate.confirmTitle')).toBeNull()
    expect(noRodape().getByRole('button', { name: 'certificate.confirmEmit' })).toBeTruthy()
  })
})
