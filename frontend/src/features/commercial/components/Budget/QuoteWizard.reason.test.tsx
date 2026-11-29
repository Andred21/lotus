import { beforeAll, describe, expect, it, vi } from 'vitest'
import { fireEvent, screen, within } from '@testing-library/react'
import { renderWithProviders } from '@shared/testing/providers'
import { registerPrimeLocales } from '@shared/config/primeLocale'
import type { QuoteData } from '@shared/types/generated'
import { QuoteWizard } from './QuoteWizard'

vi.mock('react-i18next', async (importOriginal) => {
  const { mockUseTranslation } = await import('@shared/testing/i18n')
  return {
    ...(await importOriginal<typeof import('react-i18next')>()),
    useTranslation: mockUseTranslation({
      t: (key, opts) => (opts ? `${key}|${JSON.stringify(opts)}` : key),
    }),
  }
})

const mocks = vi.hoisted(() => ({
  updateError: null as unknown,
}))

vi.mock('../../api/useQuotes', () => ({
  useCreateQuote: () => ({ mutate: vi.fn(), isPending: false, error: null }),
  useUpdateQuote: () => ({ mutate: vi.fn(), isPending: false, error: mocks.updateError }),
}))

const CURSOS = [{ id: 7, name: 'Alta tensión', workload_hours: 8 }]
vi.mock('../../hooks/useQuoteCourseSearch', () => ({
  useQuoteCourseSearch: () => ({
    data: CURSOS, list: CURSOS, search: '', setSearch: () => {}, isLoading: false, isError: false,
    errorDetail: undefined, errorHint: '', loadError: null, refetch: () => Promise.resolve(),
    isEmpty: false, unusable: false, failedWithoutData: false, noResults: false,
  }),
}))

beforeAll(registerPrimeLocales)

const COTACAO = {
  id: 3, course_id: 7, status: 'pending', turma_status: null, student_count: 12, code: 'COT-0001-2',
  value_uf: '450.5000', purchase_order: null, planned_start_date: null, planned_end_date: null,
} as unknown as QuoteData

const montar = (quote: QuoteData | null = null) =>
  renderWithProviders(<QuoteWizard visible budgetId={1} quote={quote} onlyUf={false} onHide={() => {}} />, {
    route: '/presupuestos/1',
  })

const rodape = () => document.querySelector('.p-dialog-footer') as HTMLElement
const titulo = () => document.querySelector('.p-dialog-title')?.textContent ?? ''
/** Rótulos dos botões do rodapé, na ordem em que aparecem. */
const botoes = () => within(rodape()).getAllByRole('button').map((b) => b.textContent)

describe('QuoteWizard — motivo do Siguiente desabilitado', () => {
  it('Siguiente sem curso escolhido mostra o motivo visível', () => {
    montar()

    expect((screen.getByRole('button', { name: 'quote.next' }) as HTMLButtonElement).disabled).toBe(true)
    const motivo = screen.getByText('quote.nextNeedsCourse')
    expect(motivo.className).not.toContain('sr-only')
  })

  it('o motivo some quando o curso é escolhido', () => {
    montar()

    fireEvent.click(screen.getByText('Alta tensión'))

    expect((screen.getByRole('button', { name: 'quote.next' }) as HTMLButtonElement).disabled).toBe(false)
    expect(screen.queryByText('quote.nextNeedsCourse')).toBeNull()
  })

  it('passo 1: dica à esquerda, Cancelar e Siguiente primário com seta', () => {
    montar()

    expect(botoes()).toEqual(['common.cancel', 'quote.next'])
    // Saída `secondary` (preenchida), não o `text` de antes.
    expect(within(rodape()).getByRole('button', { name: 'common.cancel' }).className).not.toContain('p-button-text')
    // A dica abre o rodapé: vem antes dos dois botões.
    const dica = within(rodape()).getByText('quote.nextNeedsCourse')
    expect(dica.compareDocumentPosition(within(rodape()).getByRole('button', { name: 'common.cancel' })) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    const seguinte = within(rodape()).getByRole('button', { name: 'quote.next' })
    expect(seguinte.className).toContain('lotus-btn-primary')
    expect(seguinte.querySelector('svg')).not.toBeNull()
  })

  it('passo 2: Volver à esquerda de Cancelar, e Crear primário com check', () => {
    montar()
    fireEvent.click(screen.getByText('Alta tensión'))
    fireEvent.click(screen.getByRole('button', { name: 'quote.next' }))

    expect(botoes()).toEqual(['quote.back', 'common.cancel', 'quote.create'])
    const volver = within(rodape()).getByRole('button', { name: 'quote.back' })
    expect(volver.className).toContain('p-button-text')
    expect(volver.querySelector('svg')).not.toBeNull()
    expect(within(rodape()).getByRole('button', { name: 'common.cancel' }).className).not.toContain('p-button-text')
    const crear = within(rodape()).getByRole('button', { name: 'quote.create' })
    expect(crear.className).toContain('lotus-btn-primary')
    expect(crear.querySelector('svg')).not.toBeNull()
  })

  it('passo 2 em edição: o primário é Guardar', () => {
    montar(COTACAO)

    expect(botoes()).toEqual(['quote.back', 'common.cancel', 'common.save'])
  })

  it('criar: título "Nueva cotización"; editar: o código da cotização', () => {
    const { unmount } = montar()
    expect(titulo()).toContain('quote.new')
    unmount()

    montar(COTACAO)
    expect(titulo()).toContain('quote.titleWithCode|{"code":"COT-0001-2"}')
    expect(titulo()).not.toContain('quote.edit')
  })

  it('o 422 de course_id aparece no banner de erro, não num <p> solto', () => {
    mocks.updateError = { title: 'Validation', status: 422, errors: { course_id: ['El curso ya no existe.'] } }
    montar(COTACAO)

    const aviso = screen.getByText('El curso ya no existe.')
    expect(aviso.tagName).not.toBe('P')
    expect(aviso.closest('[role="alert"]')).not.toBeNull()
    mocks.updateError = null
  })
})

describe('QuoteWizard — título de edição', () => {
  it('cotação sem código no payload vira "—", nunca "Cotización " vazio', () => {
    montar({ ...COTACAO, code: undefined } as unknown as QuoteData)

    expect(titulo()).toContain('"code":"—"')
  })

  it('cotação com código leva o código no título', () => {
    montar(COTACAO)

    expect(titulo()).toContain('"code":"COT-0001-2"')
  })
})
