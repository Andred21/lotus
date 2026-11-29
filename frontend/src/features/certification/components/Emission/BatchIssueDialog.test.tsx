import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, screen, within } from '@testing-library/react'
import { renderWithProviders } from '@shared/testing/providers'
import type { EmissionPanelTurmaData } from '@shared/types/generated'
import { BatchIssueDialog } from './BatchIssueDialog'
import type { useBatchIssue } from '../../hooks/useBatchIssue'

vi.mock('react-i18next', async (importOriginal) => {
  const { mockUseTranslation } = await import('@shared/testing/i18n')
  return {
    ...(await importOriginal<typeof import('react-i18next')>()),
    useTranslation: mockUseTranslation(),
  }
})

type Batch = ReturnType<typeof useBatchIssue>
const batch = vi.hoisted<{ current: Partial<Batch> }>(() => ({ current: {} }))
vi.mock('../../hooks/useBatchIssue', () => ({ useBatchIssue: () => batch.current as Batch }))

const TURMA = {
  id: 1,
  redatores: [{ redator_id: 7, name: 'María Relatora', has_firma: false }],
} as unknown as EmissionPanelTurmaData

const noRodape = () => within(document.querySelector<HTMLElement>('.p-dialog-footer')!)
const montar = (onHide = () => {}) => renderWithProviders(<BatchIssueDialog turma={TURMA} onHide={onHide} />)

const confirmacao = (over: Partial<Batch> = {}) =>
  ({ report: null, pendientes: [{}, {}], redatorId: 7, pending: false, message: null, fieldErrors: null, submit: vi.fn(), setRedatorId: vi.fn(), ...over }) as unknown as Partial<Batch>

beforeEach(() => {
  batch.current = {}
})

describe('BatchIssueDialog — o relatório do lote', () => {
  it('o folio emitido leva ícone check (não o glifo ✓) e não quebra', () => {
    batch.current = {
      report: [{ enrollmentId: 1, studentName: 'Ana Torres', ok: true, codigo: 'LOT-2026-1001' }],
      okCount: 1,
      failedCount: 0,
    } as unknown as Partial<Batch>

    montar()

    const folio = screen.getByText('LOT-2026-1001')
    const tag = folio.closest('.p-tag') as HTMLElement

    expect(tag.textContent).not.toContain('✓')
    expect(tag.querySelector('svg[aria-hidden="true"]')).toBeTruthy()
    expect(tag.className).toContain('whitespace-nowrap')
  })

  it('relatório só com Cerrar no rodapé, que fecha o diálogo', () => {
    batch.current = {
      report: [{ enrollmentId: 1, studentName: 'Ana Torres', ok: true, codigo: 'LOT-2026-1001' }],
      okCount: 1,
      failedCount: 0,
    } as unknown as Partial<Batch>
    const onHide = vi.fn()

    montar(onHide)

    expect(noRodape().getAllByRole('button')).toHaveLength(1)
    fireEvent.click(noRodape().getByRole('button', { name: 'common.close' }))
    expect(onHide).toHaveBeenCalledTimes(1)
  })
})

describe('BatchIssueDialog — a confirmação', () => {
  it('Cancelar e Confirmar emissão no rodapé; sem redator o primário fica apagado', () => {
    batch.current = confirmacao({ redatorId: null })

    montar()

    expect(noRodape().getByRole('button', { name: 'common.cancel' })).toBeTruthy()
    expect((noRodape().getByRole('button', { name: 'certificate.confirmEmit' }) as HTMLButtonElement).disabled).toBe(true)
  })

  it('busy trava o X, o Esc e a saída, e põe o primário em loading', () => {
    batch.current = confirmacao({ pending: true })
    const onHide = vi.fn()

    montar(onHide)

    expect(document.querySelector('.p-dialog-header-close')).toBeNull()
    fireEvent.keyDown(document.querySelector('.p-dialog') as HTMLElement, { key: 'Escape' })
    expect(onHide).not.toHaveBeenCalled()
    expect((noRodape().getByRole('button', { name: 'common.cancel' }) as HTMLButtonElement).disabled).toBe(true)
    expect(noRodape().getByRole('button', { name: /certificate\.confirmEmit/ }).querySelector('.p-button-loading-icon, .animate-spin')).toBeTruthy()
  })

  it('aviso de firma em FormWarningBanner quando o redator escolhido não tem firma', () => {
    batch.current = confirmacao()

    montar()

    const aviso = screen.getByText('certificate.warnings.redatorWithoutFirma')
    expect(aviso.tagName).toBe('P')
    expect(aviso.getAttribute('role')).toBe('status')
    // Aviso, não bloqueio.
    expect((noRodape().getByRole('button', { name: 'certificate.confirmEmit' }) as HTMLButtonElement).disabled).toBe(false)
  })
})
