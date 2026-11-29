import { beforeAll, describe, expect, it, vi } from 'vitest'
import { fireEvent, screen, waitFor } from '@testing-library/react'
import { renderWithProviders } from '@shared/testing/providers'
import { registerPrimeLocales } from '@shared/config/primeLocale'
import type { QuoteData } from '@shared/types/generated'
import { QuoteWizard } from './QuoteWizard'

vi.mock('react-i18next', async (importOriginal) => {
  const { mockUseTranslation } = await import('@shared/testing/i18n')
  return {
    ...(await importOriginal<typeof import('react-i18next')>()),
    useTranslation: mockUseTranslation(),
  }
})

const mocks = vi.hoisted(() => ({ emVoo: false }))

// Com `emVoo` a atualização nunca responde: é o envio em curso.
vi.mock('../../api/useQuotes', () => ({
  useCreateQuote: () => ({ mutate: vi.fn(), isPending: false, error: null }),
  useUpdateQuote: () => ({ mutate: vi.fn(), isPending: mocks.emVoo, error: null }),
}))

const CURSOS = [{ id: 7, name: 'Alta tensión', workload_hours: 8 }]
vi.mock('../../hooks/useQuoteCourseSearch', () => ({
  useQuoteCourseSearch: () => ({
    data: CURSOS, list: CURSOS, search: '', setSearch: () => {}, isLoading: false, isError: false,
    errorDetail: undefined, errorHint: '', loadError: null, refetch: () => Promise.resolve(),
    isEmpty: false, unusable: false, failedWithoutData: false, noResults: false,
  }),
}))

const COTACAO = {
  id: 3, course_id: 7, status: 'pending', turma_status: null, student_count: 12,
  value_uf: '450.5000', purchase_order: null, planned_start_date: null, planned_end_date: null,
} as unknown as QuoteData

const montar = (emVoo: boolean) => {
  mocks.emVoo = emVoo
  const onHide = vi.fn()
  renderWithProviders(<QuoteWizard visible budgetId={1} quote={COTACAO} onlyUf={false} onHide={onHide} />, {
    route: '/presupuestos/1',
  })
  // Rascunho: a guarda perguntaria ao fechar.
  fireEvent.change(screen.getByLabelText('quote.valueUf'), { target: { value: '999' } })
  return onHide
}

const perguntou = () => screen.queryByText('common.discardTitle') !== null
const apertarEsc = () => fireEvent.keyDown(document, { key: 'Escape', code: 'Escape' })

beforeAll(registerPrimeLocales)

/** Revisão do bloco 69, foco 1: com o envio em voo, `busy` vence a guarda de rascunho. */
describe('QuoteWizard — envio em voo', () => {
  it('controle: sem envio, o Esc com rascunho abre o descarte', async () => {
    const onHide = montar(false)

    apertarEsc()

    await waitFor(() => expect(perguntou()).toBe(true))
    expect(onHide).not.toHaveBeenCalled()
  })

  it('com o envio em voo, o Esc não fecha e não abre o descarte', async () => {
    const onHide = montar(true)

    apertarEsc()
    await new Promise((r) => setTimeout(r, 0))

    expect(perguntou()).toBe(false)
    expect(onHide).not.toHaveBeenCalled()
  })

  it('com o envio em voo, o X some, a saída apaga e o primário carrega', () => {
    montar(true)

    expect(document.querySelector('.p-dialog-header-close')).toBeNull()
    expect((screen.getByRole('button', { name: 'common.cancel' }) as HTMLButtonElement).disabled).toBe(true)
    expect(document.querySelector('.p-dialog-footer .p-button-loading')).not.toBeNull()
  })
})
