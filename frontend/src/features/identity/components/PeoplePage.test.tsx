import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, screen, waitFor } from '@testing-library/react'
import { renderWithProviders } from '@shared/testing/providers'
import { api } from '@shared/api/axios'
import { PeoplePage } from './PeoplePage'

vi.mock('react-i18next', async (importOriginal) => {
  const { mockUseTranslation } = await import('@shared/testing/i18n')
  return {
    ...(await importOriginal<typeof import('react-i18next')>()),
    useTranslation: mockUseTranslation(),
  }
})

/** Conta no limite do AXIOS, não no do hook: é GET de verdade que a D-04 mede,
 * e contar renders do hook contaria outra coisa. */
const gets: string[] = []

beforeEach(() => {
  gets.length = 0
  vi.spyOn(api, 'get').mockImplementation(((url: string) => {
    gets.push(url)
    // `/api/students` pagina no servidor (spec D1) e responde o envelope
    // `{ data, meta }`; as demais listas seguem array cru.
    if (url === '/api/students') {
      return Promise.resolve({ data: { data: [], meta: { page: 1, per_page: 10, total: 0, last_page: 1, total_unfiltered: 0 } } })
    }
    return Promise.resolve({ data: [] })
  }) as never)
})

afterEach(() => {
  vi.restoreAllMocks()
})

const montar = () =>
  // `staleTime` NÃO entra aqui: é justamente o que a página passa e o que
  // este teste mede. Fixá-lo no client provaria o client, não a página.
  renderWithProviders(<PeoplePage />, { route: '/' })

const gtsDe = (recurso: string) => gets.filter((u) => u === `/api/${recurso}`).length

describe('PeoplePage — uma aba, um GET', () => {
  it('a montagem busca SO a aba ativa', async () => {
    montar()

    await waitFor(() => expect(gtsDe('redatores')).toBe(1))
    // O defeito da D-04: `useStudentsPage()` no corpo da página buscava alunos
    // com a aba de alunos fechada.
    expect(gtsDe('students')).toBe(0)
  })

  it('abrir a segunda aba busca a segunda aba, uma vez', async () => {
    montar()
    await waitFor(() => expect(gtsDe('redatores')).toBe(1))

    fireEvent.click(screen.getByRole('tab', { name: 'redator.tabStudents' }))

    await waitFor(() => expect(gtsDe('students')).toBe(1))
    expect(gtsDe('redatores')).toBe(1)
  })

  it('voltar a aba dentro da janela NAO refaz o GET', async () => {
    // Sem `staleTime` a volta refaria: default 0 com `refetchOnMount` ligado
    // (AppProviders.tsx:6-10). Alternar 3 vezes custaria 4 GETs contra os 2 de
    // hoje -- o conserto estrutural sozinho pioraria quem alterna.
    montar()
    await waitFor(() => expect(gtsDe('redatores')).toBe(1))

    fireEvent.click(screen.getByRole('tab', { name: 'redator.tabStudents' }))
    await waitFor(() => expect(gtsDe('students')).toBe(1))

    fireEvent.click(screen.getByRole('tab', { name: 'redator.tabRedatores' }))
    await waitFor(() => expect(gtsDe('students')).toBe(1))

    expect(gtsDe('redatores')).toBe(1)
  })
})

/** UI-03 da passada da Task 9: com o ícone, as duas abas somam 298px numa faixa de 261
 * (390x844) e a segunda aparecia cortada, sem seta. Em jsdom não há layout; o efeito
 * observável de `scrollable` é a classe `p-tabview-scrollable` (e as setas do Prime). */
describe('PeoplePage — régua de abas', () => {
  it('a régua de abas rola quando transborda, com seta', () => {
    const { container } = montar()
    expect(container.querySelector('.p-tabview-scrollable')).not.toBeNull()
  })
})
