import { useTranslation } from 'react-i18next'
import { AppDialog, AppButton, AppFileUpload, FormErrorBanner, type AppDialogActions } from '@shared/ui'
import { useImportStudentsFlow } from '../../hooks/useImportStudentsFlow'
import { ImportCounts } from './ImportCounts'
import { ImportResultSummary } from './ImportResultSummary'
import { ImportTriageTable } from './ImportTriageTable'

type Props = {
  turmaId: number
  visible: boolean
  onHide: () => void
  /** Identifica a turma no cabeçalho ("Importar planilla · 2026-118"). */
  turmaLabel?: string
  /** Empresa da turma: o destino da troca de empresa na triagem. */
  clientName?: string
}

const secondary = { color: 'var(--text-color-secondary)' }

export function ImportDialog({ turmaId, visible, onHide, turmaLabel, clientName }: Props) {
  const { t } = useTranslation()
  const f = useImportStudentsFlow(turmaId)
  const k = (key: string, opts?: Record<string, unknown>) => t(`operation.enrollment.import.${key}`, opts)
  const close = () => {
    if (f.pending) return
    f.close()
    onHide()
  }

  const hasRows = f.rows.length > 0

  const header = turmaLabel ? `${k('title')} · ${turmaLabel}` : k('title')

  // Três rodapés, um por passo. O envio e o resultado sem erros têm só a saída
  // (Cerrar); a triagem confirma; o resultado com erros põe o Corregir à direita.
  const refusedCount = f.result?.errors.length ?? 0
  const actions: AppDialogActions =
    f.step === 'triage'
      ? {
          // Planilha só com cabeçalho: não há o que confirmar nem o que explicar.
          hint: hasRows ? k('footerHint') : undefined,
          exit: { onClick: close },
          primary: hasRows
            ? {
                label: k('confirm', { count: f.sendableCount }),
                icon: 'check',
                disabled: f.sendableCount === 0,
                onClick: f.confirm,
              }
            : undefined,
        }
      : f.step === 'result'
        ? {
            exit: { label: k('close'), onClick: close },
            primary:
              refusedCount > 0
                ? { label: k('reviewRefused'), icon: 'edit', onClick: f.reviewRefused }
                : undefined,
          }
        : { exit: { onClick: close } }

  return (
    <AppDialog
      size="lg"
      visible={visible}
      header={header}
      onHide={close}
      busy={f.pending}
      dismissableMask={false}
      actions={actions}
    >
      <div className="space-y-4">
        <FormErrorBanner message={f.sizeError || f.message || (f.nothingImported ? k('nothingImported') : null)} />

        {f.step === 'upload' && (
          <>
            <p className="text-sm" style={secondary}>{k('help')}</p>
            <div className="flex flex-wrap items-center gap-2">
              <AppFileUpload
                accept=".xlsx,.csv"
                chooseLabel={k('choose')}
                onSizeReject={f.setSizeError}
                uploadHandler={(e) => f.upload(e.files)}
                disabled={f.pending}
              />
              {/* Mesmo papel dos botões de arquivo do manual: secundário, com o ícone do tipo. */}
              <AppButton
                label={k('template')}
                icon="fileSheet"
                variant="secondary"
                loading={f.templatePending}
                disabled={f.pending}
                onClick={f.downloadTemplate}
              />
            </div>
            {f.pending && <p className="text-sm" style={secondary}>{k('uploading')}</p>}
          </>
        )}

        {f.step === 'triage' && (
          <>
            <ImportCounts counts={f.counts} />
            <ImportTriageTable
              rows={f.rows}
              canUpdateRegistration={f.canUpdateRegistration}
              clientName={clientName}
              onEdit={f.edit}
              onRemove={f.remove}
              onSetUpdate={f.setUpdate}
            />
          </>
        )}

        {f.step === 'result' && f.result && <ImportResultSummary result={f.result} />}
      </div>
    </AppDialog>
  )
}
