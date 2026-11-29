import { useTranslation } from 'react-i18next'
import {
  AppDialog,
  AppSkeleton,
  AppErrorState,
  AppTag,
  CertificateFolio,
  FormErrorBanner,
  FormField,
  fieldLabelClass,
} from '@shared/ui'
import type { CertificateData } from '@shared/types/generated'
import type { ProblemDetails } from '@shared/api/axios'
import { formatDate, loadErrorHint, CERTIFICATE_STATUS_SEVERITY, certificateStatusLabelKey } from '@shared/lib'
import { useCertificatePdfOpener } from '../hooks/useCertificatePdfOpener'

type Props = {
  /** Sempre conhecido de imediato (vem da linha, ou da resposta do POST de
   * emissão) — o PDF abre pelo id, sem depender do `certificate` ter chegado. */
  certificateId: number
  /** `null` enquanto `loading`/`error`. Vem de `useCertificate` (query pontual,
   * em `useEmissionPanelState` e em `useHistorial`) e não da linha da lista: um
   * certificado visto e depois revogado precisa refletir a revogação assim que
   * `useRevokeCertificate` invalida `detailKey(certificateId)` — este diálogo
   * fica aberto por cima da lista. Logo após emitir, a própria mutação já
   * semeou o cache (`certificatesApi.ts`). */
  certificate: CertificateData | null
  loading: boolean
  error: ProblemDetails | null
  onRetry?: () => void
  onHide: () => void
}

/** O visualizador ÚNICO de certificado (bloco 69, D4): a Emissão (logo após
 * emitir, ou no `Ver` de uma linha) e o Historial (`Ver` e o "após reemitir")
 * abrem este mesmo diálogo. Em cima, o cartão do folio; embaixo, os campos
 * só-leitura (RUT, vigência, estado e, revogado, data e motivo). Aluno e curso
 * moram só no cartão — repeti-los nos campos era o mesmo dado duas vezes.
 *
 * Todos os dados saem do `snapshot`, nunca da linha viva: aluno renomeado
 * pós-emissão divergiria do PDF legal (D12). Campo só-leitura vai por
 * `FormField readOnly`, não por input desabilitado, que cortava o nome do curso
 * e o motivo da revogação — texto longo, dado de peso legal (spec BD-3 §4).
 *
 * O título é o código do certificado, o mesmo para vigente e revogado: um
 * "Certificado emitido" mentiria sobre um revogado aberto pelo Historial. Antes
 * de o certificado chegar não há código, então a moldura carregando/erro leva
 * só "Certificado". */
export function CertificateDialog({ certificateId, certificate, loading, error, onRetry, onHide }: Props) {
  const { t } = useTranslation()
  const pdf = useCertificatePdfOpener(certificateId)
  const status = certificate?.display_status ?? null

  return (
    <AppDialog
      size="md"
      visible
      header={certificate ? t('certificate.dialogTitle', { code: certificate.codigo }) : t('certificate.colCertificate')}
      onHide={onHide}
      busy={pdf.pending}
      actions={{
        // Com primário a saída nasceria "Cancelar", e aqui não há o que cancelar.
        exit: { label: t('common.close') },
        primary: certificate
          ? { label: t('certificate.downloadPdf'), icon: 'download', onClick: pdf.open }
          : undefined,
      }}
    >
      {loading && <AppSkeleton height="14rem" />}

      {error && (
        /* A UNICA tela que imprime o `detail` CRU do servidor, e é deliberado:
           `CorruptedSnapshotException` implementa `PublicDetail` justamente
           para o suporte descobrir aqui QUAIS campos do snapshot faltam (D8 da
           spec de certificação). Todas as outras passam por `screenDetail`
           (shared/lib), que só deixa passar o `detail` de servidor nos status
           da allowlist da P-70 — e o desta exceção é 500, fora dela. Trocá-la
           por `screenDetail` desfaz a D8. Vale para os dois caminhos (Emissão e
           Historial) desde o bloco 69: os dois leem o mesmo
           `GET /api/certificates/{id}`, e a razão é a mesma. A página de
           validação do site (a do QR) NÃO é exceção: lá quem lê não é o suporte. */
        <AppErrorState
          title={t('common.loadError')}
          detail={error.detail ?? t(loadErrorHint(error))}
          retryLabel={t('common.retry')}
          onRetry={onRetry}
        />
      )}

      {certificate && status && (
        <div className="space-y-4">
          <FormErrorBanner message={pdf.popupBlocked ? t('certificate.popupBlocked') : pdf.message} />

          <div className="rounded-surface border p-6" style={{ borderColor: 'var(--surface-border)' }}>
            <p className={`text-center ${fieldLabelClass}`} style={{ color: 'var(--text-color-secondary)' }}>
              {t('certificate.issuedHeading')}
            </p>
            <p className="mt-2 text-center text-lg font-semibold">{certificate.snapshot.aluno.name}</p>
            <p className="text-center text-sm" style={{ color: 'var(--text-color-secondary)' }}>
              {certificate.snapshot.curso.name}
            </p>
            <div className="mt-3">
              <CertificateFolio label={t('certificate.fieldCodigo')} folio={certificate.codigo} />
            </div>
            <p className="mt-2 text-center text-xs" style={{ color: 'var(--text-color-secondary)' }}>
              {t('certificate.issuedBy', { date: formatDate(new Date(certificate.created_at)) })}
            </p>
          </div>

          <FormField label={t('certificate.fieldRut')} readOnly value={certificate.snapshot.aluno.rut ?? '—'} />
          <FormField
            label={t('certificate.fieldVigencia')}
            readOnly
            value={
              certificate.valido_ate
                ? formatDate(new Date(`${certificate.valido_ate}T00:00:00`))
                : t('certificate.vigenciaIndefinida')
            }
          />
          {/* `readOnly`, e não `children`: a pílula não é controle, e por
              `children` a label saía com `htmlFor` apontando para um id que
              nenhum elemento carrega — label morta (P-37). */}
          <FormField
            label={t('certificate.fieldEstado')}
            readOnly
            value={<AppTag severity={CERTIFICATE_STATUS_SEVERITY[status]} value={t(certificateStatusLabelKey(status))} />}
          />

          {status === 'revocado' && (
            <>
              <FormField
                label={t('certificate.fieldRevokedAt')}
                readOnly
                value={certificate.revoked_at ? formatDate(new Date(certificate.revoked_at)) : '—'}
              />
              <FormField label={t('certificate.revokeReason')} readOnly value={certificate.revocation_reason ?? '—'} />
            </>
          )}
        </div>
      )}
    </AppDialog>
  )
}
