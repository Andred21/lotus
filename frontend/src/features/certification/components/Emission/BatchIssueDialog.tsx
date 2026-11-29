import { useTranslation } from 'react-i18next'
import { AppDialog, AppDropdown, AppTag, FormField, FormErrorBanner } from '@shared/ui'
import type { EmissionPanelTurmaData } from '@shared/types/generated'
import { useBatchIssue } from '../../hooks/useBatchIssue'
import { RedatorFirmaWarning } from './EmissionWarnings'

type Props = {
  turma: EmissionPanelTurmaData
  onHide: () => void
}

/** Confirmação + relatório de emissão em lote. Ao contrário do
 * `ConfirmIssueDialog`, o diálogo NÃO fecha após o POST — a resposta vira o
 * próprio corpo: uma linha por item do `report` (nome do aluno já resolvido
 * pelo hook), `AppTag` com ícone check e o código quando `ok`, severity danger com o `error`
 * cru do backend (já es-CL — não traduzir, não envolver em `t()`) quando
 * não. Lote parcial (alguns emitidos, outros rejeitados) é o caso normal,
 * não um erro — a invalidação do painel (`useIssueBatch`) já repintou a
 * tabela atrás deste diálogo. */
export function BatchIssueDialog({ turma, onHide }: Props) {
  const { t } = useTranslation()
  const batch = useBatchIssue(turma)

  // O relatório só tem Cerrar (sem `primary` a saída é Cerrar); a confirmação
  // tem Cancelar + Confirmar emissão. `busy` trava X, Esc e saída durante o POST:
  // fechar soltaria o observer da mutação e o resultado do lote chegaria sem
  // ninguém para exibi-lo.
  const actions = batch.report
    ? {}
    : {
        primary: {
          label: t('certificate.confirmEmit'),
          icon: 'check' as const,
          disabled: batch.redatorId == null,
          onClick: batch.submit,
        },
      }

  return (
    <AppDialog
      size="sm"
      visible
      header={t(batch.report ? 'certificate.batchResultTitle' : 'certificate.batchConfirmTitle')}
      onHide={onHide}
      actions={actions}
      busy={batch.pending}
    >
      {!batch.report ? (
        <div className="space-y-4">
          <FormErrorBanner message={batch.message} />
          <p className="text-sm" style={{ color: 'var(--text-color-secondary)' }}>
            {t('certificate.batchConfirmBody', { count: batch.pendientes.length })}
          </p>
          <FormField label={t('certificate.fieldRedator')} required error={batch.fieldErrors?.redator_id?.[0]}>
            <AppDropdown
              value={batch.redatorId}
              options={turma.redatores.map((r) => ({ label: r.name, value: r.redator_id }))}
              optionLabel="label"
              optionValue="value"
              placeholder={t('certificate.fieldRedator')}
              onChange={(e) => batch.setRedatorId(e.value)}
            />
          </FormField>
          <RedatorFirmaWarning turma={turma} redatorId={batch.redatorId} />
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-sm font-medium">
            {t('certificate.batchResultSummary', { ok: batch.okCount, failed: batch.failedCount })}
          </p>
          <div className="space-y-2">
            {batch.report.map((row) => (
              <div key={row.enrollmentId} className="flex items-center justify-between gap-3">
                <span className="text-sm">{row.studentName}</span>
                {row.ok ? (
                  <AppTag severity="success" icon="check" className="whitespace-nowrap" value={row.codigo} />
                ) : (
                  <AppTag severity="danger" value={row.error ?? ''} />
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </AppDialog>
  )
}
