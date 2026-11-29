import { describe, expect, it, vi } from 'vitest'
import { fireEvent, screen, within } from '@testing-library/react'
import { renderWithProviders } from '@shared/testing/providers'
import type { ApprovalRuleData, EnrollmentData } from '@shared/types/generated'
import { RegisterResultDialog } from './RegisterResultDialog'
import { useRegisterResult } from '../../hooks/useRegisterResult'

vi.mock('react-i18next', async (importOriginal) => {
  const { mockUseTranslation } = await import('@shared/testing/i18n')
  return {
    ...(await importOriginal<typeof import('react-i18next')>()),
    useTranslation: mockUseTranslation(),
  }
})

vi.mock('../../hooks/useRegisterResult', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../hooks/useRegisterResult')>()
  return { useRegisterResult: vi.fn(real.useRegisterResult) }
})

const RULE: ApprovalRuleData = { min_grade: 4, min_attendance_pct: 70 }

// Nota e presença que a regra aprova, com o status ainda pendente: divergência.
const DIVERGENTE: EnrollmentData = {
  id: 5, turma_id: 1, student_id: 9, name: 'Ana Torres', rut: '11.111.111-1', email: null, phone: null,
  approval_status: 'pendiente', attendance_pct: '80', grades: { final: '5' } as never,
  result_locked: false, photo_url: null,
}

const montar = (enrollment: EnrollmentData) =>
  renderWithProviders(
    <RegisterResultDialog turmaId={1} enrollment={enrollment} visible approvalRule={RULE} onHide={() => {}} />,
  )

describe('RegisterResultDialog — aviso da regra mínima', () => {
  it('mostra o aviso quando o status diverge da regra, sem desabilitar o Salvar', () => {
    montar(DIVERGENTE)

    expect(screen.getByText('certificate.result.ruleSuggestsApproved')).toBeTruthy()
    expect((screen.getByRole('button', { name: 'common.save' }) as HTMLButtonElement).disabled).toBe(false)
  })

  it('sem divergência não há aviso', () => {
    montar({ ...DIVERGENTE, approval_status: 'aprobado' })

    expect(screen.queryByText('certificate.result.ruleSuggestsApproved')).toBeNull()
  })
})

/** Bloco 43: os botões moravam no corpo, e o footer navy ficava vazio. */
describe('RegisterResultDialog — footer', () => {
  it('cancelar e salvar vivem no footer', () => {
    montar(DIVERGENTE)

    const rodape = document.querySelector('.p-dialog-footer') as HTMLElement
    expect(within(rodape).getByRole('button', { name: 'common.save' })).toBeTruthy()
    expect(within(rodape).getByRole('button', { name: 'common.cancel' })).toBeTruthy()
    const corpo = document.querySelector('.p-dialog-content') as HTMLElement
    expect(within(corpo).queryByRole('button', { name: 'common.save' })).toBeNull()
  })
})

/** Bloco 69: rodapé por props — Guardar com ícone, busy trava o Esc, aviso no FormWarningBanner. */
describe('RegisterResultDialog — rodapé padrão', () => {
  it('Guardar tem ícone e o aviso da regra sai no FormWarningBanner (role status)', () => {
    montar(DIVERGENTE)

    const rodape = document.querySelector('.p-dialog-footer') as HTMLElement
    expect(within(rodape).getByRole('button', { name: 'common.save' }).querySelector('svg')).not.toBeNull()
    const aviso = screen.getByRole('status')
    expect(aviso.textContent).toBe('certificate.result.ruleSuggestsApproved')
  })

  it('com o PUT em voo o primário carrega, a saída trava e o Esc não fecha', () => {
    const real = vi.mocked(useRegisterResult).getMockImplementation()!
    vi.mocked(useRegisterResult).mockImplementation((...args) => ({ ...real(...args), submitting: true }))
    const onHide = vi.fn()
    renderWithProviders(
      <RegisterResultDialog turmaId={1} enrollment={DIVERGENTE} visible approvalRule={RULE} onHide={onHide} />,
    )

    const rodape = document.querySelector('.p-dialog-footer') as HTMLElement
    expect(within(rodape).getByRole('button', { name: 'common.save' }).classList.contains('p-button-loading')).toBe(true)
    expect((within(rodape).getByRole('button', { name: 'common.cancel' }) as HTMLButtonElement).disabled).toBe(true)
    fireEvent.keyDown(document.querySelector('.p-dialog')!, { key: 'Escape' })
    expect(onHide).not.toHaveBeenCalled()
    vi.mocked(useRegisterResult).mockImplementation(real)
  })
})
