import { afterEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import type { QuoteData } from '@shared/types/generated'
import { QuotesList } from './QuotesList'

vi.mock('react-i18next', async (importOriginal) => {
  const { mockUseTranslation } = await import('@shared/testing/i18n')
  return {
    ...(await importOriginal<typeof import('react-i18next')>()),
    useTranslation: mockUseTranslation(),
  }
})

const cursos = vi.hoisted(() => ({
  current: { isError: false, errorDetail: undefined as string | undefined, resolved: true },
}))

vi.mock('../../hooks/useQuotesListCourses', () => ({
  useQuotesListCourses: () => ({
    courseName: () => (cursos.current.resolved ? 'Alta tensión' : '—'),
    hasCourse: () => cursos.current.resolved,
    isError: cursos.current.isError,
    errorDetail: cursos.current.errorDetail,
    refetch: () => {},
  }),
}))

vi.mock('../../hooks/useQuoteFiles', () => ({
  useQuoteFiles: () => ({
    fileError: null,
    sizeError: null,
    isUploading: () => false,
    upload: () => {},
    remove: () => {},
    setSizeError: () => {},
  }),
}))

const COTACAO = {
  id: 1, course_id: 7, status: 'pending', value_uf: '10', student_count: 2, files: [],
} as unknown as QuoteData

/** Props do switch/arquivados exigidos pela assinatura desde a Task 6 (spec D5).
 * Todas as montagens deste arquivo testam o modo `active`, então entram fixos. */
const arquivadoVazio = {
  items: [],
  loading: false,
  error: null,
  refetch: () => undefined,
  restoring: false,
}
const PROPS_ARQUIVADOS = {
  canManageApproved: false,
  mode: 'active' as const,
  archived: arquivadoVazio,
  onRestore: () => {},
}

afterEach(() => {
  cursos.current = { isError: false, errorDetail: undefined, resolved: true }
})

describe('QuotesList sob falha do GET de cursos', () => {
  it('falha que custou o nome: avisa SEM esconder as cotações', () => {
    cursos.current = { isError: true, errorDetail: 'Sin conexión', resolved: false }

    render(<QuotesList quotes={[COTACAO]} {...PROPS_ARQUIVADOS} />)

    expect(screen.getByRole('alert').textContent).toContain('Sin conexión')
    // O ponto da D2: valor UF, status e arquivos vieram do GET do orçamento, que
    // carregou bem — esconder o registro por falha de NOME é o erro inverso.
    expect(screen.getByText('—')).toBeTruthy()
  })

  it('falha que o cache absorveu: nome na tela, nenhum aviso', () => {
    cursos.current = { isError: true, errorDetail: 'Sin conexión', resolved: true }

    render(<QuotesList quotes={[COTACAO]} {...PROPS_ARQUIVADOS} />)

    // Anunciar falha que não custou nada é a tese do bloco invertida (Q-1b).
    expect(screen.queryByRole('alert')).toBeNull()
    expect(screen.getByText('Alta tensión')).toBeTruthy()
  })

  it('sem falha não há aviso nenhum', () => {
    render(<QuotesList quotes={[COTACAO]} {...PROPS_ARQUIVADOS} />)

    expect(screen.queryByRole('alert')).toBeNull()
    expect(screen.getByText('Alta tensión')).toBeTruthy()
  })
})

it('a lista de cotações não desenha régua própria para o alternador', () => {
  const { container } = render(<QuotesList quotes={[COTACAO]} {...PROPS_ARQUIVADOS} />)
  expect(container.querySelector('.justify-end.px-4.pt-4')).toBeNull()
})

/** f1 UI-02 remedida na run 5 de 2026-08-30: o par saía 40px (Rechazar,
 * `size="small"`) contra 44px (Aprobar, `compact`). A ênfase já estava no
 * sentido certo, mas dois botões da mesma linha em alturas diferentes é degrau
 * sem papel — o par confirmar/recusar divide a geometria e separa o sentido
 * pelo `severity`. */
it('Rechazar e Aprobar dividem a geometria da linha', () => {
  render(
    <QuotesList
      quotes={[COTACAO]}
      {...PROPS_ARQUIVADOS}
      onApprove={() => {}}
      onReject={() => {}}
    />,
  )

  const rechazar = screen.getByRole('button', { name: /quote\.reject/i })
  const aprobar = screen.getByRole('button', { name: /quote\.approve/i })
  expect(rechazar.className).toContain('px-3 py-2.5 text-sm')
  expect(aprobar.className).toContain('px-3 py-2.5 text-sm')
  expect(rechazar.className).not.toContain('border-2') // 1px, como o compact do Aprobar
  // `p-button-sm` (40px do Prime) criava o degrau.
  expect(rechazar.classList.contains('p-button-sm')).toBe(false)
})

describe('QuotesList: um slot de documento por cotação', () => {
  const arq = (id: number, nome: string, created_at: string) => ({
    id, type: 'quote_document', original_name: nome, mime: 'application/pdf', size: 10,
    download_url: `/f/${id}`, created_at,
  })

  it('com dois arquivos mostra só o mais recente, com ver, baixar, substituir e excluir', () => {
    const q = {
      ...COTACAO,
      files: [arq(1, 'antiga.pdf', '2026-01-01T10:00:00Z'), arq(2, 'nova.pdf', '2026-01-01T10:00:00Z')],
    } as unknown as QuoteData

    render(<QuotesList quotes={[q]} {...PROPS_ARQUIVADOS} />)

    expect(screen.getByText('nova.pdf')).toBeTruthy()
    expect(screen.queryByText('antiga.pdf')).toBeNull()
    expect(screen.getByLabelText('common.preview')).toBeTruthy()
    expect(screen.getByLabelText('common.download')).toBeTruthy()
    expect(screen.getByLabelText('common.replaceNamed')).toBeTruthy()
    expect(screen.getByLabelText('common.deleteNamed')).toBeTruthy()
  })

  it('sem arquivo mostra o enviar com dica', () => {
    render(<QuotesList quotes={[COTACAO]} {...PROPS_ARQUIVADOS} />)

    expect(screen.getByText('common.notLoaded')).toBeTruthy()
    expect(screen.getByLabelText('common.uploadFileNamed')).toBeTruthy()
  })
})
