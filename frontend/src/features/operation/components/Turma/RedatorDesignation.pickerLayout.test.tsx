import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { api } from '@shared/api/axios'
import { createWrapper } from '@shared/testing/providers'
import { useSessionStore } from '@shared/stores/sessionStore'
import type { RedatorData, TurmaData } from '@shared/types/generated'
import { RedatorDesignation } from './RedatorDesignation'

/**
 * Picker de redator, correções da passada visual do bloco 69: a linha cabe a 390 px e o erro de
 * um designar que falhou não vaza para a confirmação de OUTRO redator. Caminho real do hook ao
 * componente — só o transporte, a lista de redatores e o i18n são trocados.
 */
vi.mock('react-i18next', async (importOriginal) => {
  const { mockUseTranslation } = await import('@shared/testing/i18n')
  return {
    ...(await importOriginal<typeof import('react-i18next')>()),
    useTranslation: mockUseTranslation({ t: (k, o) => (o ? `${k}|${JSON.stringify(o)}` : k) }),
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
const CURSO = 9

function redator(id: number, over: { courseIds?: number[]; reuf?: boolean } = {}): RedatorData {
  return {
    id, name: `Redator ${id}`, rut: '1-9', email: `r${id}@lotus.cl`, phone: null, is_active: true,
    course_ids: over.courseIds ?? [CURSO],
    documents: over.reuf === false ? [] : [{ id: id * 10, type: 'REUF', valid_until: '2999-01-01' }],
    photo_url: null, last_login: null,
  } as unknown as RedatorData
}

const TURMA = { id: 5, course_id: CURSO, status: 'em_andamento', redatores: [] } as unknown as TurmaData
const PICK = /operation\.redator\.pick/

function abrirPicker() {
  const { wrapper: Provedor } = createWrapper()
  render(<Provedor><RedatorDesignation turma={TURMA} /></Provedor>)
  fireEvent.click(screen.getByRole('button', { name: /operation\.redator\.designate/ }))
}

beforeEach(() => {
  post.mockReset()
  lista.data = [redator(1), redator(6), redator(2, { courseIds: [1], reuf: false })]
  useSessionStore.setState({
    status: 'authenticated',
    user: {
      id: 1, uuid: 'u-1', name: 'Q', email: 'q@lotus.cl', type: 'admin', is_active: true, roles: [],
      permissions: ['operation.turma.assign_redator'], photo_url: null,
    },
  })
})

describe('picker de redator: correções da passada visual', () => {
  it('a linha deixa a identidade encolher e não espreme o botão Designar (390 px)', () => {
    abrirPicker()

    for (const botao of screen.getAllByRole('button', { name: PICK })) {
      const linha = botao.closest('li') as HTMLElement
      // O jsdom não mede layout: guarda-se o contrato das classes (medida real no passada-visual.md).
      expect(botao.className).toMatch(/\bshrink-0\b/)
      const identidade = linha.firstElementChild as HTMLElement
      expect(identidade.className).toMatch(/\bmin-w-0\b/)
      // A célula de identidade precisa de teto para o truncate existir.
      expect(identidade.firstElementChild?.className).toMatch(/\bmin-w-0\b.*\bmax-w-full\b|\bmax-w-full\b.*\bmin-w-0\b/)
    }
  })

  it('o erro de designar um redator não reaparece na confirmação de outro redator inelegível', async () => {
    post.mockImplementationOnce(() =>
      Promise.reject({ type: 'about:blank', title: 'Unprocessable', status: 422, detail: 'El redactor 1 no puede ser designado', instance: '' }),
    )
    abrirPicker()
    // Falha a designação do idôneo (primeira opção): o erro mora no picker.
    fireEvent.click(screen.getAllByRole('button', { name: PICK })[0])
    expect((await screen.findByRole('alert')).textContent).toBe('El redactor 1 no puede ser designado')

    // Escolhe outro, inelegível: a confirmação abre limpa, sem o erro do pedido anterior.
    fireEvent.click(screen.getAllByRole('button', { name: PICK })[2])
    const titulo = await screen.findByText('operation.redator.confirmIneligibleTitle')
    const confirmacao = titulo.closest('.p-dialog') as HTMLElement
    await waitFor(() => expect(within(confirmacao).queryByRole('alert')).toBeNull())
    expect(screen.queryByText('El redactor 1 no puede ser designado')).toBeNull()
  })
})
