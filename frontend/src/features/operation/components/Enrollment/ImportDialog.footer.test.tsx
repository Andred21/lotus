import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, screen, within } from '@testing-library/react'
import { renderWithProviders } from '@shared/testing/providers'
import type { ImportResultData } from '@shared/types/generated'
import type { TriageRow } from '../../hooks/useImportStudentsFlow'
import { ImportDialog } from './ImportDialog'

vi.mock('react-i18next', async (importOriginal) => {
  const { mockUseTranslation } = await import('@shared/testing/i18n')
  return {
    ...(await importOriginal<typeof import('react-i18next')>()),
    useTranslation: mockUseTranslation({ t: (k, o) => (o ? `${k} ${JSON.stringify(o)}` : k) }),
  }
})

const flow = vi.hoisted(() => ({ current: {} as Record<string, unknown> }))
vi.mock('../../hooks/useImportStudentsFlow', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks/useImportStudentsFlow')>()),
  useImportStudentsFlow: () => flow.current,
}))

const ROW: TriageRow = {
  row: 2, rut: '11.111.111-1', name: 'Ana Pérez', email: 'ana@x.cl', phone: null, status: 'new',
  message: null, update_refusal: null, current_client: null, archived: false, divergent: [], registered_name: null,
  registered_email: null, registered_phone: null, edited: false, removed: false, update_registration: false, update_blocked: null, refused: false,
}
const RESULT: ImportResultData = {
  created: 1, relinked: 0, already_enrolled: 0, moved: [], errors: [], enrolled_total: 1, contracted_count: 10,
}

const fns = {
  setSizeError: vi.fn(), upload: vi.fn(), edit: vi.fn(), remove: vi.fn(), setUpdate: vi.fn(),
  confirm: vi.fn(), reviewRefused: vi.fn(), downloadTemplate: vi.fn(), close: vi.fn(),
}

function setFlow(over: Record<string, unknown>) {
  flow.current = {
    step: 'upload', rows: [], counts: { new: 0, registered: 0, moves: 0, already_enrolled: 0, error: 0 },
    sendableCount: 0, canUpdateRegistration: true, result: null, pending: false, templatePending: false, sizeError: null, message: null,
    ...fns, ...over,
  }
}

const montar = (onHide = vi.fn()) => {
  renderWithProviders(<ImportDialog turmaId={7} visible onHide={onHide} turmaLabel="2026-118" clientName="CGE" />)
  return onHide
}

beforeEach(() => vi.clearAllMocks())

const rodape = () => document.querySelector('.p-dialog-footer') as HTMLElement
const botoes = () => within(rodape()).getAllByRole('button').map((b) => b.textContent)

/** Bloco 69: o rodapé vem por props e muda com o passo. */
describe('ImportDialog — rodapé padrão', () => {
  it('no envio o rodapé tem só o Cerrar', () => {
    setFlow({ step: 'upload' })
    montar()
    expect(botoes()).toEqual(['common.close'])
  })

  it('na triagem: dica, Cancelar e Confirmar N filas com ícone check', () => {
    setFlow({ step: 'triage', rows: [ROW], sendableCount: 1 })
    montar()
    expect(within(rodape()).getByText('operation.enrollment.import.footerHint')).toBeTruthy()
    expect(botoes()).toEqual(['common.cancel', expect.stringContaining('operation.enrollment.import.confirm')])
    const confirmar = within(rodape()).getByRole('button', { name: /operation\.enrollment\.import\.confirm/ })
    expect(confirmar.querySelector('svg')).not.toBeNull()
    expect(confirmar.classList.contains('p-button-loading')).toBe(false)
  })

  it('na triagem enviando: primário carrega e a saída trava', () => {
    setFlow({ step: 'triage', rows: [ROW], sendableCount: 1, pending: true })
    montar()
    const confirmar = within(rodape()).getByRole('button', { name: /operation\.enrollment\.import\.confirm/ })
    expect(confirmar.classList.contains('p-button-loading')).toBe(true)
    expect((within(rodape()).getByRole('button', { name: 'common.cancel' }) as HTMLButtonElement).disabled).toBe(true)
  })

  it('resultado com erros: Cerrar à esquerda (secundário), Corregir filas rechazadas à direita (primário)', () => {
    setFlow({ step: 'result', result: { ...RESULT, errors: [{ row: 3, message: 'x' }] } })
    montar()
    expect(botoes()).toEqual(['operation.enrollment.import.close', 'operation.enrollment.import.reviewRefused'])
    const [fechar, corrigir] = within(rodape()).getAllByRole('button')
    expect(fechar.classList.contains('lotus-btn-secondary')).toBe(true)
    expect(corrigir.classList.contains('lotus-btn-primary')).toBe(true)
    expect(corrigir.querySelector('svg')).not.toBeNull()
  })

  it('resultado sem erros: só o Cerrar', () => {
    setFlow({ step: 'result', result: RESULT })
    montar()
    expect(botoes()).toEqual(['operation.enrollment.import.close'])
  })

  it('a mensagem da API sai no FormErrorBanner (role alert)', () => {
    setFlow({ message: 'Turma concluída' })
    montar()
    expect(screen.getByRole('alert').textContent).toBe('Turma concluída')
  })

  it('com o envio em voo o Esc não fecha', () => {
    setFlow({ step: 'upload', pending: true })
    const onHide = montar()
    fireEvent.keyDown(document.querySelector('.p-dialog')!, { key: 'Escape' })
    expect(onHide).not.toHaveBeenCalled()
  })
})
