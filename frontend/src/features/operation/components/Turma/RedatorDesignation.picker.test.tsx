import { beforeEach, describe, expect, it, vi } from 'vitest'
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { api } from '@shared/api/axios'
import { createWrapper } from '@shared/testing/providers'
import { useSessionStore } from '@shared/stores/sessionStore'
import type { RedatorData, TurmaData } from '@shared/types/generated'
import { RedatorDesignation } from './RedatorDesignation'

/** Picker de redator (spec D14): o diálogo espera a designação. Caminho real hook → componente. */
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
const TURMA_COM_REDATOR = { ...TURMA_VAZIA, redatores: [{ id: 3, name: 'Carla', email: 'c@lotus.cl', photo_url: null }] } as unknown as TurmaData

const PICK = /operation\.redator\.pick/
const ABRIR = /operation\.redator\.designate/
function falha422(detail: string) {
  return { type: 'about:blank', title: 'Unprocessable', status: 422, detail, instance: '' }
}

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
const rodape = () => document.querySelector('.p-dialog-footer') as HTMLElement
const fecharDoHeader = () => document.querySelector('.p-dialog-header-close')

beforeEach(() => {
  post.mockReset()
  del.mockReset()
  lista.data = [redator(1), redator(6), redator(2, { courseIds: [1], reuf: false })]
  useSessionStore.setState({
    status: 'authenticated',
    user: { id: 1, uuid: 'u-1', name: 'Q', email: 'q@lotus.cl', type: 'admin', is_active: true, roles: [], permissions: ['operation.turma.assign_redator'], photo_url: null },
  })
})

describe('picker de redator espera a designação (D14)', () => {
  it('escolher mantém o diálogo aberto com busy até a resposta e fecha no sucesso', async () => {
    const resposta = emVoo()
    post.mockReturnValue(resposta.promise as never)
    montar()
    abrirPicker()

    fireEvent.click(screen.getAllByRole('button', { name: PICK })[0])

    await waitFor(() => expect(fecharDoHeader()).toBeNull())
    expect(screen.getByText('operation.redator.pickerTitle')).toBeTruthy()
    expect(within(rodape()).getByRole('button', { name: 'common.close' })).toHaveProperty('disabled', true)
    for (const b of screen.getAllByRole('button', { name: PICK })) expect(b).toHaveProperty('disabled', true)

    await act(async () => { resposta.resolve({ data: TURMA_COM_REDATOR }) })

    await waitFor(() => expect(screen.queryByText('operation.redator.pickerTitle')).toBeNull())
    expect(post).toHaveBeenCalledWith('/api/turmas/5/redatores/1')
  })

  it('422 na designação: diálogo segue aberto, erro no FormErrorBanner dentro dele, nova escolha funciona', async () => {
    post.mockImplementationOnce(() => Promise.reject(falha422('El redactor ya está designado')))
    montar()
    abrirPicker()

    fireEvent.click(screen.getAllByRole('button', { name: PICK })[0])

    const banner = await screen.findByRole('alert')
    expect(banner.textContent).toBe('El redactor ya está designado')
    expect(banner.closest('.p-dialog')).not.toBeNull()
    expect(screen.getByText('operation.redator.pickerTitle')).toBeTruthy()
    expect(fecharDoHeader()).not.toBeNull()

    const segunda = emVoo()
    post.mockReturnValueOnce(segunda.promise as never)
    fireEvent.click(screen.getAllByRole('button', { name: PICK })[1])

    await waitFor(() => expect(screen.queryByRole('alert')).toBeNull())
    await act(async () => { segunda.resolve({ data: TURMA_COM_REDATOR }) })
    await waitFor(() => expect(screen.queryByText('operation.redator.pickerTitle')).toBeNull())
    expect(post).toHaveBeenLastCalledWith('/api/turmas/5/redatores/6')
  })

  it('erro do Remover aparece na tela, não no diálogo', async () => {
    del.mockImplementationOnce(() => Promise.reject(falha422('No se puede quitar al redactor')))
    montar(TURMA_COM_REDATOR)

    fireEvent.click(screen.getByRole('button', { name: /operation\.redator\.remove/ }))

    const erro = await screen.findByText('No se puede quitar al redactor')
    expect(erro.closest('.p-dialog')).toBeNull()
    expect(screen.queryByText('operation.redator.pickerTitle')).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: /operation\.redator\.change/ }))
    const dialogo = (await screen.findByText('operation.redator.pickerTitle')).closest('.p-dialog') as HTMLElement
    expect(within(dialogo).queryByText('No se puede quitar al redactor')).toBeNull()
    expect(within(dialogo).queryByRole('alert')).toBeNull()
  })

  it('picker no tamanho md, rodapé só com Cerrar', () => {
    montar()
    abrirPicker()

    const dialogo = screen.getByText('operation.redator.pickerTitle').closest('.p-dialog') as HTMLElement
    expect(dialogo.className).toContain('max-w-[48rem]')
    const botoes = within(rodape()).getAllByRole('button')
    expect(botoes).toHaveLength(1)
    expect(botoes[0].textContent).toContain('common.close')
  })
})
