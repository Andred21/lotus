import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@shared/api/axios'
import type { ProblemDetails } from '@shared/api/axios'
import { pageEndpoint } from '@shared/api/page'
import { problemFromBlob } from '@shared/api/problemFromBlob'
import type {
  BatchIssueItemResultData,
  CertificateData,
  CertificateExportQueryData,
  CertificateExportSummaryData,
  CertificatePageMetaData,
  CertificateQuoteOptionData,
  EmissionPanelTurmaData,
} from '@shared/types/generated'

const panelKey = ['certificates', 'emission-panel'] as const
export const listKey = ['certificates', 'list'] as const
const quotesKey = ['certificates', 'quotes'] as const
const detailKey = (id: number) => ['certificates', 'detail', id] as const

/** `enabled` porque o endpoint exige `certification.certificate.issue`:
 * consumidor que pode montar sem essa permissão (Historial, que só a usa para
 * o Reemitir) desliga a query em vez de colher um 403 garantido.
 * `period` é a janela (spec D7, `Y-m-d`, ambos inclusivos): sem `period_start`
 * o servidor aplica os 12 meses; sem `period_end`, não há limite superior. As
 * duas datas entram na chave: cada janela é uma página de cache própria, e o
 * `panelKey` continua prefixo de todas para as invalidações. */
export type EmissionPanelPeriod = { period_start?: string; period_end?: string }

export function useEmissionPanel(enabled = true, period?: EmissionPanelPeriod) {
  return useQuery<EmissionPanelTurmaData[], ProblemDetails>({
    queryKey: [...panelKey, period?.period_start ?? 'default', period?.period_end ?? 'open'],
    queryFn: () =>
      api
        .get<EmissionPanelTurmaData[]>('/api/certificates/emission-panel', {
          params: period ?? {},
        })
        .then((r) => r.data),
    enabled,
    // O Historial monta um segundo observador desta chave (Reemitir); com
    // `staleTime` 0 ele refazia o GET ao sair da aba Emisión (f3 UI-09).
    // Precedente: `useCrudPage`/`CourseStep`. A invalidação pós-emissão
    // ignora `staleTime`, então emitir continua repintando o painel.
    staleTime: 30_000,
  })
}

/** A página do Historial (spec D1): busca, filtro de estado e ordenação no
 * servidor, resumo por estado no `meta` (D6). */
export const certificatesPage = pageEndpoint<CertificateData, CertificatePageMetaData>('/api/certificates')

/** `refetchOnWindowFocus` vence o default `false` do `AppProviders`: o
 * `display_status` de cada linha é derivado no servidor a partir do "hoje" de
 * Santiago e congela no fetch. Aba do Historial aberta atravessando a
 * meia-noite mostraria `vigente` sobre certificado já vencido (Q-1 do review
 * de 2026-08-24). Catraca em `certificatesApi.test.tsx`. Limite conhecido: a
 * aba que nunca perde o foco só corrige no próximo remonte. */
export const certificatesTableOptions = { key: listKey, refetchOnWindowFocus: true } as const

/** As opções do filtro de cotação do Historial (spec §5.2): só cotações com ao
 * menos um certificado, da mais recente para a mais antiga — a ordem e o corte
 * são do servidor. Emitir pode abrir uma cotação nova na lista, então a key
 * entra nas invalidações de `useInvalidate`. */
export function useCertificateQuotes() {
  return useQuery<CertificateQuoteOptionData[], ProblemDetails>({
    queryKey: quotesKey,
    queryFn: () => api.get<CertificateQuoteOptionData[]>('/api/certificates/quotes').then((r) => r.data),
  })
}

/** Certificado pontual por id — o `Ver` de uma linha já emitida
 * (`useEmissionPanelState`) só recebe `{id, codigo, status}` do painel
 * (`EmissionPanelCertificateData`), sem `created_at`. Busca UM certificado
 * (`GET /api/certificates/{id}`) em vez de puxar a página inteira do
 * Historial — o histórico é um arquivo legal que só cresce, sem teto. */
export function useCertificate(id: number | null) {
  return useQuery<CertificateData, ProblemDetails>({
    queryKey: id === null ? (['certificates', 'detail', 'none'] as const) : detailKey(id),
    queryFn: () => api.get<CertificateData>(`/api/certificates/${id}`).then((r) => r.data),
    enabled: id !== null,
    // Mesmo motivo da página do Historial: o diálogo `Ver` imprime o estado
    // derivado, e ele congela no fetch.
    refetchOnWindowFocus: true,
  })
}

/** Emitir muda as duas telas: o painel de emissão (o alumno some da lista de
 * pendentes) e o histórico (o certificado novo aparece). Toda mutação de
 * emissão/revogação invalida as duas keys. */
function useInvalidate() {
  const qc = useQueryClient()
  return () => {
    qc.invalidateQueries({ queryKey: panelKey })
    qc.invalidateQueries({ queryKey: listKey })
    qc.invalidateQueries({ queryKey: quotesKey })
  }
}

export function useIssueCertificate() {
  const invalidate = useInvalidate()
  const qc = useQueryClient()
  return useMutation<CertificateData, ProblemDetails, { enrollmentId: number; redatorId: number }>({
    mutationFn: ({ enrollmentId, redatorId }) =>
      api
        .post<CertificateData>(`/api/enrollments/${enrollmentId}/certificate`, { redator_id: redatorId })
        .then((r) => r.data),
    // A resposta do POST já É o certificado — semeia a key de detalhe com ela
    // para o `CertificateDialog` pós-emissão abrir sem round-trip extra por um dado
    // que acabou de chegar (mesma key que `useCertificate` lê).
    onSuccess: (certificate) => {
      qc.setQueryData(detailKey(certificate.id), certificate)
      invalidate()
    },
  })
}

export function useIssueBatch() {
  const invalidate = useInvalidate()
  return useMutation<BatchIssueItemResultData[], ProblemDetails, { enrollmentIds: number[]; redatorId: number }>({
    mutationFn: ({ enrollmentIds, redatorId }) =>
      api
        .post<BatchIssueItemResultData[]>('/api/certificates/batch', {
          enrollment_ids: enrollmentIds,
          redator_id: redatorId,
        })
        .then((r) => r.data),
    // `onSettled`, não `onSuccess`: cada item do lote tem transação própria, e
    // um 500 no meio deixa certificados já commitados (guarda em
    // `BatchIssueTest::test_falha_inesperada_no_meio_do_lote_preserva_o_que_ja_saiu`).
    // Invalidar só no sucesso deixava o painel mostrando `sin_emitir` para
    // matrícula já certificada.
    onSettled: invalidate,
  })
}

export function useRevokeCertificate() {
  const invalidate = useInvalidate()
  const qc = useQueryClient()
  return useMutation<CertificateData, ProblemDetails, { certificateId: number; reason: string }>({
    mutationFn: ({ certificateId, reason }) =>
      api.post<CertificateData>(`/api/certificates/${certificateId}/revoke`, { reason }).then((r) => r.data),
    // Sem isto, um certificado visto (`Ver`) e depois revogado (Historial,
    // Task 8) segue mostrando o detalhe pré-revogação: `panelKey`/`listKey`
    // não cobrem `detailKey`, e a query pontual do `Ver` (`useCertificate`)
    // fica presa no cache antigo. Era inofensivo enquanto a revogação não
    // tinha UI — deixa de ser no mesmo commit que a ganha.
    onSuccess: (certificate) => {
      qc.invalidateQueries({ queryKey: detailKey(certificate.id) })
      invalidate()
    },
  })
}

/** Os filtros da tabela que a exportação repete (spec §5.3): o conjunto
 * exportado é o da listagem, então o servidor recebe os MESMOS `q`,
 * `display_status` e `quote_id`. Derivado do DTO gerado: filtro novo no
 * backend entra aqui sem edição à mão. */
export type CertificateExportFilters = Partial<CertificateExportQueryData>

export type CertificateExportFormat = 'planilha' | 'zip'

type ExportParams = Record<string, string | number>

/** Vazio some da query, como no `useServerTable`: o servidor lê "ausente" como "todos". */
function exportParams(filters: CertificateExportFilters): ExportParams {
  const params: ExportParams = {}
  if (filters.q) params.q = filters.q
  if (filters.display_status) params.display_status = filters.display_status
  if (filters.quote_id != null) params.quote_id = filters.quote_id
  return params
}

/** O N do aviso e os revogados que ficam de fora (spec §5.3), da mesma query que
 * exporta. `gcTime: 0` + `staleTime: 0`: o conjunto muda a cada emissão ou
 * revogação, e reabrir o diálogo tem de contar de novo, não repintar o número
 * da abertura anterior. */
export function useCertificateExportSummary(filters: CertificateExportFilters, enabled: boolean) {
  const params = exportParams(filters)
  return useQuery<CertificateExportSummaryData, ProblemDetails>({
    queryKey: ['certificates', 'export-summary', params],
    queryFn: () =>
      api.get<CertificateExportSummaryData>('/api/certificates/export/summary', { params }).then((r) => r.data),
    enabled,
    staleTime: 0,
    gcTime: 0,
    retry: false,
  })
}

/** `filename` do `Content-Disposition`. A API o lista em `exposed_headers` do
 * CORS (`config/cors.php`), então ele é legível entre origens também (dev,
 * :5173 → :8080); o nome genérico é só o fallback para o header ausente. */
function filenameOf(disposition: unknown, format: CertificateExportFormat): string {
  const header = typeof disposition === 'string' ? disposition : ''
  const encoded = /filename\*=UTF-8''([^;]+)/i.exec(header)?.[1]
  if (encoded) return decodeURIComponent(encoded.trim())
  const plain = /filename="?([^";]+)"?/i.exec(header)?.[1]
  return plain?.trim() || `certificados.${format === 'zip' ? 'zip' : 'xlsx'}`
}

/** Baixa a planilha ou o ZIP. O timeout do cliente (120 s, `shared/api/axios`)
 * cobre o ZIP no teto de 70 certificados (~57 s é projeção: 70 × 0,81 s, o pior
 * ritmo por certificado medido, não um ZIP de 70 medido) sem ajuste. O corpo
 * de erro também chega como Blob: `problemFromBlob` o devolve ao envelope 7807. */
export function useCertificateExportDownload() {
  return useMutation<
    { blob: Blob; filename: string },
    ProblemDetails,
    { format: CertificateExportFormat; filters: CertificateExportFilters }
  >({
    mutationFn: ({ format, filters }) =>
      api
        .get<Blob>(`/api/certificates/export/${format}`, { params: exportParams(filters), responseType: 'blob' })
        .then((r) => ({
          blob: r.data,
          filename: filenameOf((r.headers as Record<string, unknown> | undefined)?.['content-disposition'], format),
        }))
        .catch(async (error: unknown) => {
          throw await problemFromBlob(error)
        }),
  })
}
