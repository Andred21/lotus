import { useTranslation } from 'react-i18next'
import { AppButton } from '@shared/ui'
import { dangerText } from '@shared/styles/tokens'
import { useTurmaManualOpener } from '../../hooks/useTurmaManualOpener'

export function ManualButton({ turmaId }: { turmaId: number }) {
  const { t } = useTranslation()
  const manual = useTurmaManualOpener(turmaId)

  return (
    <div className="flex flex-col items-end gap-1">
      <div className="flex flex-wrap gap-2">
        <AppButton
          label={t('operation.documents.manualPdf')}
          icon="filePdf"
          variant="secondary"
          loading={manual.pdfPending}
          onClick={manual.openPdf}
        />
        <AppButton
          label={t('operation.documents.manualDocx')}
          icon="fileDoc"
          variant="secondary"
          loading={manual.docxPending}
          onClick={manual.downloadDocx}
        />
      </div>
      {(manual.popupBlocked || manual.pdfError || manual.docxError) && (
        <p className="text-sm" style={{ color: dangerText }}>
          {manual.popupBlocked
            ? t('operation.documents.popupBlocked')
            : (manual.pdfError ?? manual.docxError)}
        </p>
      )}
    </div>
  )
}
