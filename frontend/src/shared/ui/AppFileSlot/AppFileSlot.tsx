import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { AppButton } from '../AppButton'
import { AppFileActions, type AppFileActionsProps } from '../AppFileActions'
import type { PreviewableFile } from '../AppFilePreviewDialog'
import { AppFileRow } from '../AppFileRow'
import { AppFileUpload, type FileUploadHandlerEvent } from '../AppFileUpload'
import { DICA_ESQUERDA } from '../dicaEsquerda'

type RemovalProps<T extends PreviewableFile> = Pick<
  AppFileActionsProps<T>,
  'onRemove' | 'removing' | 'removeLabel' | 'confirmTitle' | 'confirmMessage' | 'confirmLabel' | 'removeError'
>

/** O arquivo do slot: o que a pré-visualização exige e, opcional, a data de envio
 * que a linha mostra. */
type SlotFile = PreviewableFile & { created_at?: string | null }

export type AppFileSlotProps<T extends SlotFile> = RemovalProps<T> & {
  /** Cabeçalho do cartão: texto (vira o rótulo) ou nó (texto + tag de estado, que
   * ficam nas pontas). Ausente = cartão sem cabeçalho. */
  title?: ReactNode
  file: T | null | undefined
  onPreview: (file: T) => void
  /** Ausente = sem enviar nem substituir (só leitura). */
  onUpload?: (e: FileUploadHandlerEvent) => void
  /** Nome acessível do enviar. Default `common.uploadFile`, o próprio texto visível. Se a tela
   * passar o seu (com o tipo), ele COMEÇA pelo texto visível (WCAG 2.5.3): `common.uploadFileNamed`. */
  uploadLabel?: string
  /** Nome acessível e dica do substituir. Default `common.replace`. Onde a tela
   * repete o verbo para vários documentos, o nome leva o tipo (D-23). */
  replaceLabel?: string
  accept?: string
  maxBytes?: number
  uploading?: boolean
  onSizeReject?: (message: string) => void
  /** Arquivo escolhido e ainda não enviado (criação: sem id para o endpoint). É
   * um `File` do browser, sem `download_url`: a linha traz só o tirar do stage. */
  staged?: File
  onUnstage?: () => void
  /** Corpo extra abaixo da linha (prévia da assinatura, aviso). */
  children?: ReactNode
}

/**
 * Slot de arquivo: cartão com título, a linha do arquivo e as ações só-ícone, na
 * ordem ver, baixar, substituir, excluir. Vazio mostra "não carregado" e o enviar, com rótulo.
 *
 * Nasce do cartão de documentos do redator e vale para o produto inteiro
 * (bloco 47). Reverte a D8 da spec de upload de 2026-07-31, que rejeitou um slot
 * compartilhado, por decisão do João (2026-11-01).
 *
 * A tela passa só o que tem: sem `onUpload` não há enviar nem substituir; sem
 * `onRemove`, sem lixeira. Excluir confirma sempre (`AppFileActions`).
 */
export function AppFileSlot<T extends SlotFile>({
  title,
  file,
  onPreview,
  onUpload,
  uploadLabel,
  replaceLabel,
  accept,
  maxBytes,
  uploading,
  onSizeReject,
  staged,
  onUnstage,
  children,
  ...removal
}: AppFileSlotProps<T>) {
  const { t } = useTranslation()

  // `rotulado`: o enviar do slot vazio mostra "Subir arquivo" e veste o secundário (§6.7);
  // o substituir da linha segue só-ícone. O nome acessível é o da tela nos dois (D-23).
  const picker = (label: string, rotulado = false) =>
    onUpload && (
      <AppFileUpload
        accessibleName={label}
        accept={accept}
        maxBytes={maxBytes}
        disabled={uploading}
        onSizeReject={onSizeReject}
        uploadHandler={onUpload}
        {...(rotulado ? { chooseLabel: t('common.uploadFile'), chooseOptions: { icon: 'upload' as const } } : null)}
      />
    )

  let body: ReactNode
  if (staged) {
    body = (
      <AppFileRow
        name={staged.name}
        mime={staged.type}
        size={staged.size}
        actions={
          <AppButton
            icon="close"
            text
            severity="danger"
            aria-label={removal.removeLabel ?? t('common.delete')}
            tooltip={removal.removeLabel ?? t('common.delete')}
            tooltipOptions={DICA_ESQUERDA}
            onClick={onUnstage}
          />
        }
      />
    )
  } else if (file) {
    body = (
      <AppFileRow
        name={file.original_name}
        mime={file.mime}
        size={file.size}
        createdAt={file.created_at}
        actions={
          <AppFileActions file={file} onPreview={onPreview} {...removal}>
            {picker(replaceLabel ?? t('common.replace'))}
          </AppFileActions>
        }
      />
    )
  } else {
    body = (
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs" style={{ color: 'var(--text-color-secondary)' }}>{t('common.notLoaded')}</p>
        {picker(uploadLabel ?? t('common.uploadFile'), true)}
      </div>
    )
  }

  // A borda vem da variável do tema, não de um par Tailwind claro/escuro (D7/D18
  // do redator, de onde o cartão veio).
  return (
    <div className="rounded-surface border p-2" style={{ borderColor: 'var(--surface-border)' }}>
      {title != null && (
        <div className="flex items-center justify-between gap-2">
          {typeof title === 'string' ? <p className="text-sm font-medium">{title}</p> : title}
        </div>
      )}
      <div className={title != null ? 'mt-2' : undefined}>{body}</div>
      {children && <div className="mt-2">{children}</div>}
    </div>
  )
}
