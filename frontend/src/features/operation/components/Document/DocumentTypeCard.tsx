import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { AppFileUpload, AppTag, AppFileRow, AppFilePreviewDialog, AppFileActions } from '@shared/ui'
import type { FileUploadHandlerEvent } from '@shared/ui'
import { useFilePreview } from '@shared/hooks'
import { turmaDocumentTypeLabel } from '@shared/lib'
import { dangerText } from '@shared/styles/tokens'
import type { TurmaDocumentData, TurmaDocumentType } from '@shared/types/generated'

type Props = {
  type: TurmaDocumentType
  files: TurmaDocumentData[]
  uploading: boolean
  onUpload: (file: File) => void
  /** Chamado só depois do "sim" da confirmação do `AppFileActions`; a Promise
   * mantém o diálogo aberto até resolver. */
  onRemove: (file: TurmaDocumentData) => void | Promise<unknown>
  removing: boolean
  removeError: string | null
  canSubmit: boolean
}

export function DocumentTypeCard({
  type,
  files,
  uploading,
  onUpload,
  onRemove,
  removing,
  removeError,
  canSubmit,
}: Props) {
  const { t } = useTranslation()
  const preview = useFilePreview<TurmaDocumentData>()
  const [sizeError, setSizeError] = useState<string | null>(null)
  const delivered = files.length > 0
  // Três cartões repetem enviar e excluir na mesma tela: o nome acessível leva o
  // tipo (D-23).
  const tipo = turmaDocumentTypeLabel(type, t)

  // Limpa o filesState/input do Prime JÁ, antes de disparar a mutação (é a
  // convenção de todo slot de upload, nunca só no onSuccess): com
  // filesState não-vazio o input some do DOM e o clique seguinte
  // reenvia o MESMO arquivo em vez de reabrir o seletor — no sucesso
  // (arquivo errado subiu) e na falha (422 rejeitado) igual. `file`
  // já foi capturado no fechamento, então segue válido para
  // `onUpload` mesmo depois do clear resetar o estado do Prime.
  const handleUpload = (e: FileUploadHandlerEvent) => {
    setSizeError(null)
    const file = e.files[0]
    if (!file) return
    e.options.clear()
    onUpload(file)
  }

  return (
    <section className="rounded-surface border p-4" style={{ borderColor: 'var(--surface-border)' }}>
      {/* `flex-wrap`: a 390 título, selo e "Subir archivo" não cabem em linha única, e o botão (que não
          quebra o rótulo) saía do cartão. Quebrando, ele desce para a linha de baixo. */}
      <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <h4 className="font-medium">{tipo}</h4>
        <AppTag
          value={t(delivered ? 'operation.documents.delivered' : 'operation.documents.pending')}
          severity={delivered ? 'success' : 'warning'}
        />
        {canSubmit && (
          <AppFileUpload
            accept="application/pdf"
            chooseLabel={t('common.uploadFile')}
            chooseOptions={{ icon: 'upload' }}
            accessibleName={t('common.uploadFileNamed', { tipo })}
            disabled={uploading}
            onSizeReject={setSizeError}
            uploadHandler={handleUpload}
          />
        )}
      </header>

      <ul role="list" className="mt-3 space-y-2">
        {files.map((file) => (
          <li key={file.id}>
            <AppFileRow
              name={file.original_name}
              mime={file.mime}
              size={file.size}
              createdAt={file.created_at}
              actions={
                <AppFileActions
                  file={file}
                  onPreview={preview.open}
                  onRemove={canSubmit ? () => onRemove(file) : undefined}
                  removing={removing}
                  removeLabel={t('common.deleteNamed', { tipo })}
                  removeError={removeError}
                  confirmTitle={t('operation.documents.removeTitle')}
                  confirmMessage={t('operation.documents.removeBody', { name: file.original_name })}
                  confirmLabel={t('operation.documents.remove')}
                />
              }
            />
          </li>
        ))}
        {!delivered && <li className="text-sm" style={{ color: 'var(--text-color-secondary)' }}>{t('operation.documents.empty')}</li>}
      </ul>

      {/* Mesma correção do `QuoteRow`: `--red-500` cru mede 3,52:1 em 14px. */}
      {sizeError && <p className="mt-2 text-sm" style={{ color: dangerText }}>{sizeError}</p>}

      <AppFilePreviewDialog file={preview.file} visible={preview.visible} onHide={preview.close} />

      {canSubmit && <p className="mt-2 text-xs" style={{ color: 'var(--text-color-secondary)' }}>{t('operation.documents.uploadHint')}</p>}
    </section>
  )
}
