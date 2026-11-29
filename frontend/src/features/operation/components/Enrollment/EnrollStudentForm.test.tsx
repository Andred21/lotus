import { describe, expect, it, vi } from 'vitest'
import { fireEvent, screen, within } from '@testing-library/react'
import { renderWithProviders } from '@shared/testing/providers'
import { EnrollStudentForm } from './EnrollStudentForm'
import { useEnrollStudentFlow } from '../../hooks/useEnrollStudentFlow'

vi.mock('react-i18next', async (importOriginal) => {
  const { mockUseTranslation } = await import('@shared/testing/i18n')
  return {
    ...(await importOriginal<typeof import('react-i18next')>()),
    useTranslation: mockUseTranslation(),
  }
})

vi.mock('../../hooks/useEnrollStudentFlow', () => ({ useEnrollStudentFlow: vi.fn() }))

type Fluxo = ReturnType<typeof useEnrollStudentFlow>

const fluxo = (sobre: Partial<Fluxo>) =>
  ({
    step: 'rut',
    rut: '11.111.111-1',
    setRut: vi.fn(),
    preview: null,
    isNewStudent: true,
    moveOpen: false,
    turmaClientName: 'Cliente',
    details: { name: '', email: '', phone: '' },
    setField: vi.fn(),
    runPreview: vi.fn(),
    confirmMove: vi.fn(),
    cancelMove: vi.fn(),
    submit: vi.fn(),
    reset: vi.fn(),
    fieldErrors: undefined,
    message: null,
    previewing: false,
    submitting: false,
    ...sobre,
  }) as unknown as Fluxo

const montar = () =>
  renderWithProviders(<EnrollStudentForm turmaId={1} turmaClientName="Cliente" visible onHide={() => {}} />)

const rodape = () => document.querySelector('.p-dialog-footer') as HTMLElement
const corpo = () => document.querySelector('.p-dialog-content') as HTMLElement

/** Bloco 43: os botões moravam no corpo, e o footer navy ficava vazio. */
describe('EnrollStudentForm — botões no footer', () => {
  it('no passo do RUT, cancelar e verificar vivem no footer', () => {
    vi.mocked(useEnrollStudentFlow).mockReturnValue(fluxo({ step: 'rut' }))
    montar()

    expect(within(rodape()).getByRole('button', { name: 'operation.enrollment.form.cancel' })).toBeTruthy()
    expect(within(rodape()).getByRole('button', { name: 'operation.enrollment.form.verify' })).toBeTruthy()
    expect(within(corpo()).queryAllByRole('button')).toHaveLength(0)
  })

  it('no passo dos dados, o footer matricula e o RUT segue travado', () => {
    vi.mocked(useEnrollStudentFlow).mockReturnValue(
      fluxo({ step: 'details', details: { name: 'Ana', email: '', phone: '' } }),
    )
    montar()

    expect(within(rodape()).getByRole('button', { name: 'operation.enrollment.form.submit' })).toBeTruthy()
    expect(within(rodape()).queryByRole('button', { name: 'operation.enrollment.form.verify' })).toBeNull()
    expect((screen.getByDisplayValue('11.111.111-1') as HTMLInputElement).disabled).toBe(true)
  })
})

/** Bloco 69: o rodapé vem por props — primário com ícone, busy na mutação, erro no banner. */
describe('EnrollStudentForm — rodapé padrão', () => {
  const primario = (nome: string) => within(rodape()).getByRole('button', { name: nome }) as HTMLButtonElement

  it('Verificar leva ícone e fica em busy durante o preview: loading, saída travada, Esc ignorado', () => {
    vi.mocked(useEnrollStudentFlow).mockReturnValue(fluxo({ step: 'rut', previewing: true }))
    const onHide = vi.fn()
    renderWithProviders(<EnrollStudentForm turmaId={1} turmaClientName="Cliente" visible onHide={onHide} />)

    expect(primario('operation.enrollment.form.verify').classList.contains('p-button-loading')).toBe(true)
    expect(primario('operation.enrollment.form.cancel').disabled).toBe(true)
    fireEvent.keyDown(document.querySelector('.p-dialog')!, { key: 'Escape' })
    expect(onHide).not.toHaveBeenCalled()
  })

  it('Verificar sem busy tem ícone e dispara o preview', () => {
    const runPreview = vi.fn()
    vi.mocked(useEnrollStudentFlow).mockReturnValue(fluxo({ step: 'rut', runPreview }))
    montar()

    const verificar = primario('operation.enrollment.form.verify')
    expect(verificar.querySelector('svg')).not.toBeNull()
    expect(verificar.classList.contains('p-button-loading')).toBe(false)
    fireEvent.click(verificar)
    expect(runPreview).toHaveBeenCalled()
  })

  it('Matricular leva ícone, fica em busy durante a matrícula e segue desabilitado sem nome', () => {
    vi.mocked(useEnrollStudentFlow).mockReturnValue(
      fluxo({ step: 'details', details: { name: 'Ana', email: '', phone: '' }, submitting: true }),
    )
    montar()
    const matricular = primario('operation.enrollment.form.submit')
    expect(matricular.querySelector('svg')).not.toBeNull()
    expect(matricular.classList.contains('p-button-loading')).toBe(true)
  })

  it('Matricular sem nome fica desabilitado', () => {
    vi.mocked(useEnrollStudentFlow).mockReturnValue(fluxo({ step: 'details' }))
    montar()
    expect(primario('operation.enrollment.form.submit').disabled).toBe(true)
  })

  it('o erro geral sai no FormErrorBanner (role alert), não num <p> solto', () => {
    vi.mocked(useEnrollStudentFlow).mockReturnValue(fluxo({ step: 'rut', message: 'Turma concluída' }))
    montar()

    const alerta = within(corpo()).getByRole('alert')
    expect(alerta.textContent).toBe('Turma concluída')
    expect(alerta.className).toContain('rounded-control')
  })

  it('o banner de erro vem no TOPO do corpo, antes dos campos (spec §6.5)', () => {
    vi.mocked(useEnrollStudentFlow).mockReturnValue(fluxo({ step: 'rut', message: 'Turma concluída' }))
    montar()

    const alerta = within(corpo()).getByRole('alert')
    const campo = corpo().querySelector('input') as HTMLElement
    expect(alerta.compareDocumentPosition(campo) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })
})
