import { beforeEach, describe, expect, it, vi } from 'vitest'
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { api } from '@shared/api/axios'
import { createWrapper } from '@shared/testing/providers'
import { useSessionStore } from '@shared/stores/sessionStore'
import type { RedatorData, TurmaData } from '@shared/types/generated'
import { RedatorDesignation } from './RedatorDesignation'

/**
 * Picker de redator (spec D14), ramo do redator inelegível: a confirmação espera a designação. Caminho real do
 * hook ao componente — só o transporte, a lista de redatores e o i18n são
 * trocados. O `useRedatorPicker` MOCKADO (como nos testes vizinhos) não prova
 * nada aqui: o que se prova é o par "fecha só no sucesso / erro dentro".
 */
vi.mock('react-i18next', async (importOriginal) => {
  const { mockUseTranslation } = await import('@shared/testing/i18n')
  return {
    ...(await importOriginal<typeof import('react-i18next')>()),
    useTranslation: mockUseTranslation({
      t: (k, o) => (o ? `${k}|${JSON.stringify(o)}` : k),
    }),
  }
})

vi.mock('@shared/api/axios', () => ({ api: { post: vi.fn(), delete: vi.fn() } }))

const lista = vi.hoisted(() => ({ data: [] as unknown[] }))
vi.mock('@shared/api/redatoresApi', () => ({
  redatoresApi: {
    useList: () => ({ data: lista.data, isLoading: false, isError: false, error: null, refetch: vi.fn() }),
  },
}))

const post = vi.mocked(api.post)
const del = vi.mocked(api.delete)

const CURSO = 9

function redator(id: number, over: { courseIds?: number[]; reuf?: boolean } = {}): RedatorData {
  return {
    id, name: `Redator ${id}`, rut: '1-9', email: `r${id}@lotus.cl`, phone: null, is_active: true,
    course_ids: over.courseIds ?? [CURSO],
    documents: over.reuf === false ? [] : [{ id: id * 10, type: 'REUF', valid_until: '2999-01-01' }],
    photo_url: null, last_login: null,
  } as unknown as RedatorData
}

const TURMA_VAZIA = { id: 5, course_id: CURSO, status: 'em_andamento', redatores: [] } as unknown as TurmaData
const TURMA_COM_REDATOR = {
  ...TURMA_VAZIA, redatores: [{ id: 3, name: 'Carla', email: 'c@lotus.cl', photo_url: null }],
} as unknown as TurmaData

const PICK = /operation\.redator\.pick/
const ABRIR = /operation\.redator\.designate/

function falha422(detail: string) {
  return { type: 'about:blank', title: 'Unprocessable', status: 422, detail, instance: '' }
}

/** Resposta em aberto: `resolve`/`reject` fecham a requisição quando o teste quiser. */
function emVoo() {
  let resolve!: (v: unknown) => void
  let reject!: (e: unknown) => void
  const promise = new Promise((res, rej) => { resolve = res; reject = rej })
  return { promise, resolve, reject }
}

function montar(turma: TurmaData = TURMA_VAZIA) {
  const { wrapper: Provedor } = createWrapper()
  render(<Provedor><RedatorDesignation turma={turma} /></Provedor>)
}

function abrirPicker() {
  fireEvent.click(screen.getByRole('button', { name: ABRIR }))
}


beforeEach(() => {
  post.mockReset()
  del.mockReset()
  lista.data = [redator(1), redator(6), redator(2, { courseIds: [1], reuf: false })]
  useSessionStore.setState({
    status: 'authenticated',
    user: {
      id: 1, uuid: 'u-1', name: 'Quien Sea', email: 'q@lotus.cl', type: 'admin',
      is_active: true, roles: [], permissions: ['operation.turma.assign_redator'], photo_url: null,
    },
  })
})

describe('confirmação de redator inelegível espera a designação (D14)', () => {
  it('inelegível: confirmação fica aberta com pending até a resposta; no erro, mostra o erro na confirmação e o picker não fecha', async () => {
    const resposta = emVoo()
    post.mockReturnValue(resposta.promise as never)
    montar()
    abrirPicker()
    // O inidôneo é a terceira opção (id 2): abre a confirmação, não designa.
    fireEvent.click(screen.getAllByRole('button', { name: PICK })[2])
    expect(await screen.findByText('operation.redator.confirmIneligibleTitle')).toBeTruthy()
    expect(post).not.toHaveBeenCalled()

    fireEvent.click(screen.getByRole('button', { name: /operation\.redator\.confirmIneligibleAction/ }))

    // Em voo: a confirmação NÃO some antes da resposta, e o botão carrega.
    await waitFor(() => expect(post).toHaveBeenCalledWith('/api/turmas/5/redatores/2'))
    expect(screen.getByText('operation.redator.confirmIneligibleTitle')).toBeTruthy()
    expect(document.querySelectorAll('.p-button-loading').length).toBeGreaterThan(0)

    await act(async () => { resposta.reject(falha422('El redactor no puede ser designado')) })

    // Erro: dentro da confirmação, UM só alert (não duplicado no picker de baixo),
    // confirmação e picker ainda abertos — nenhum erro órfão numa tela sem diálogo.
    const alerts = await screen.findAllByRole('alert')
    expect(alerts).toHaveLength(1)
    expect(alerts[0].textContent).toBe('El redactor no puede ser designado')
    const dialogoDoErro = alerts[0].closest('.p-dialog') as HTMLElement
    expect(within(dialogoDoErro).getByText('operation.redator.confirmIneligibleTitle')).toBeTruthy()
    expect(screen.getByText('operation.redator.pickerTitle')).toBeTruthy()
  })

  it('inelegível confirmado com sucesso fecha a confirmação e o picker', async () => {
    post.mockResolvedValue({ data: TURMA_COM_REDATOR })
    montar()
    abrirPicker()
    fireEvent.click(screen.getAllByRole('button', { name: PICK })[2])
    fireEvent.click(await screen.findByRole('button', { name: /operation\.redator\.confirmIneligibleAction/ }))

    await waitFor(() => expect(screen.queryByText('operation.redator.confirmIneligibleTitle')).toBeNull())
    expect(screen.queryByText('operation.redator.pickerTitle')).toBeNull()
  })

  it('cancelar a confirmação depois do erro limpa o erro e devolve o picker', async () => {
    post.mockImplementationOnce(() => Promise.reject(falha422('El redactor no puede ser designado')))
    montar()
    abrirPicker()
    fireEvent.click(screen.getAllByRole('button', { name: PICK })[2])
    fireEvent.click(await screen.findByRole('button', { name: /operation\.redator\.confirmIneligibleAction/ }))
    await screen.findByRole('alert')

    fireEvent.click(screen.getByRole('button', { name: 'common.cancel' }))

    await waitFor(() => expect(screen.queryByText('operation.redator.confirmIneligibleTitle')).toBeNull())
    expect(screen.queryByRole('alert')).toBeNull()
    expect(screen.getByText('operation.redator.pickerTitle')).toBeTruthy()
  })
})
