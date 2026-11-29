import { useId, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { AppDialog } from '../AppDialog'
import { AppIcon, type IconProp } from '../AppIcon'
import { FormErrorBanner } from '../FormField'
import { confirmSeverityStyle, type ConfirmDialogSeverity } from './style'

export type { ConfirmDialogSeverity } from './style'

/** Confirmação compacta (bloco 43): 28rem (`xs`), sem maximizar, e a severidade
 * dita antes do texto — o ícone redondo colorido no header navy (bloco 69,
 * D1/D2). `confirm` pergunta (aprovar uma cotação libera a turma na Operação),
 * `warning` avisa de um efeito
 * colateral ou de uma regra contornada (mover o aluno de cliente, designar um
 * redator inelegível) e `danger` destrói ou não tem volta.
 * É da mesma família navy do `AppDialog` que monta; o rodapé sai das props
 * (`actions`, `busy`). Apresentacional puro: não conhece feature nem
 * mutação. */
export function ConfirmDialog({
  visible, title, message, children, confirmLabel, cancelLabel, confirmIcon = 'check', confirmDisabled, confirmDisabledReason,
  severity = 'confirm', pending, error, onConfirm, onCancel,
}: {
  visible: boolean
  title: string
  message: string
  /** Conteúdo extra do corpo, depois da mensagem (ex.: lista de detalhes). */
  children?: ReactNode
  confirmLabel?: string
  /** Texto do Cancelar quando "cancelar" não descreve a saída (ex.: "Seguir editando"). */
  cancelLabel?: string
  confirmIcon?: IconProp
  /** Desliga só o confirmar (ex.: motivo obrigatório ainda vazio). */
  confirmDisabled?: boolean
  /** O porquê do confirmar apagado, em texto visível: só aparece com
   * `confirmDisabled`, depois do `children`, e é a descrição acessível do
   * botão (`aria-describedby`) — botão apagado não recebe foco, então sem o
   * vínculo o leitor de tela não chega ao motivo. */
  confirmDisabledReason?: string
  severity?: ConfirmDialogSeverity
  pending?: boolean
  error?: string | null
  onConfirm: () => void
  onCancel: () => void
}) {
  const { t } = useTranslation()
  const s = confirmSeverityStyle[severity]
  const reasonId = useId()
  const reason = confirmDisabled ? confirmDisabledReason : undefined

  const header = (
    <div data-severity={severity} className="flex items-center gap-3 pr-6">
      <span
        aria-hidden
        data-severity-icon
        className="grid size-10 shrink-0 place-items-center rounded-full"
        style={{ background: s.background, color: s.color }}
      >
        <AppIcon name={s.icon} size="lg" />
      </span>
      <span>{title}</span>
    </div>
  )

  return (
    // `busy` = requisição em voo: o `AppDialog` trava X, Esc e saída junto, porque
    // fechar aqui soltaria o observer da mutação e a resposta (403/422) chegaria
    // sem ninguém para exibi-la.
    <AppDialog
      size="xs"
      header={header}
      visible={visible}
      onHide={onCancel}
      busy={pending}
      actions={{
        exit: { label: cancelLabel, onClick: onCancel },
        // `confirm` veste a marca (a mesma grafia do `CrudDialog`, achado B3);
        // `warning` e `danger` vestem o preenchido de severidade, que é o sinal.
        primary: {
          label: confirmLabel ?? t('common.save'),
          icon: confirmIcon,
          onClick: onConfirm,
          disabled: confirmDisabled,
          severity: severity === 'confirm' ? undefined : severity,
          describedBy: reason ? reasonId : undefined,
        },
      }}
    >
      <FormErrorBanner message={error} />
      <p className="text-sm" style={{ color: 'var(--text-color-secondary)' }}>{message}</p>
      {children}
      {reason && (
        <p id={reasonId} className="mt-4 text-sm" style={{ color: 'var(--text-color-secondary)' }}>
          {reason}
        </p>
      )}
    </AppDialog>
  )
}
