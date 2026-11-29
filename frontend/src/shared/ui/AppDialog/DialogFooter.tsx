import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { AppButton } from '../AppButton'
import { AppIcon, type IconProp } from '../AppIcon'

/** Uma ação do rodapé de diálogo. `href` + `download` a desenham como link. */
export type DialogAction = {
  label: string
  icon: IconProp
  onClick?: () => void
  href?: string
  download?: string | boolean
  disabled?: boolean
  type?: 'button' | 'submit'
  form?: string
  /** Vira `aria-describedby`: o `ConfirmDialog` aponta o motivo do confirmar apagado. */
  describedBy?: string
}

export type AppDialogActions = {
  /** Saída. Sempre renderizada, `secondary`. Rótulo default: Cancelar quando há
   * `primary`, Cerrar quando não há. `onClick` default: o `onHide` do diálogo. */
  exit?: { label?: string; onClick?: () => void }
  /** `severity` só existe para a confirmação: o primário de formulário é sempre de marca. */
  primary?: DialogAction & {
    severity?: 'warning' | 'danger'
    /** Só o spinner. Default: o `busy` do diálogo. Quem trava a saída por mais que a
     * escrita (o `closeBlocked` do `CrudDialog`: upload de foto) passa o seu próprio:
     * o primário continua apagado em `busy`, mas só gira quando ele diz. */
    loading?: boolean
  }
  /** Ação terciária (`text`) com ícone, à esquerda da saída. */
  extra?: DialogAction
  /** Texto curto à esquerda de tudo, ex.: a contagem do `ImportDialog`. */
  hint?: ReactNode
}

/** Link com a cara do botão do Prime: o `Button` dele só desenha `<button>`, e um
 * `<button>` dentro de `<a>` aninharia dois interativos. Abre em aba nova, como o
 * `AppDownloadButton` faz — a URL é pré-assinada e o `download` é ignorado entre
 * origens. Em `busy` o link se apaga (`busy`) e, no primário, o ícone vira o spinner (`spinner`), como o botão. */
function ActionLink({
  action,
  busy,
  spinner,
  className,
}: {
  action: DialogAction
  /** Requisição em voo: o link se apaga (sem `href`, `aria-disabled`). */
  busy?: boolean
  /** Só o primário carrega: o `extra` apaga sem trocar o ícone. */
  spinner?: boolean
  className: string
}) {
  const off = busy || action.disabled
  return (
    <a
      href={off ? undefined : action.href}
      download={action.download}
      target="_blank"
      rel="noopener noreferrer"
      aria-disabled={off || undefined}
      aria-describedby={action.describedBy}
      className={`p-button p-component ${className} flex items-center justify-center no-underline${off ? ' p-disabled' : ''}`}
      // Apagado não age: sem `href` o `<a>` não navega, mas o `onClick` ainda rodaria.
      onClick={off ? undefined : action.onClick}
    >
      <AppIcon
        name={spinner ? 'spinner' : action.icon}
        weight={spinner ? 'regular' : 'bold'}
        className={`p-button-icon p-button-icon-left -my-0.5${spinner ? ' animate-spin' : ''}`}
      />
      <span className="p-button-label">{action.label}</span>
    </a>
  )
}

/** O rodapé de todo `AppDialog` (bloco 69, spec §6.1). Interno de `shared/ui`,
 * fora do barrel. Ordem fixa, da esquerda para a direita: dica · extra · saída ·
 * primário. A saída está SEMPRE: sem ela o diálogo só fecharia pelo X do header.
 * Os papéis são os do bloco 68 — saída `secondary`, primário `primary` (ou o
 * preenchido de severidade na confirmação), extra `text` com ícone. Em `busy`,
 * saída e extra apagam e o primário carrega. */
export function DialogFooter({
  actions,
  busy,
  onHide,
}: {
  actions?: AppDialogActions
  busy?: boolean
  onHide: () => void
}) {
  const { t } = useTranslation()
  const { exit, primary, extra, hint } = actions ?? {}
  const exitLabel = exit?.label ?? (primary ? t('common.cancel') : t('common.close'))

  return (
    <div className="flex flex-wrap items-center justify-end gap-2">
      {hint && (
        <span className="mr-auto text-sm" style={{ color: 'var(--text-color-secondary)' }}>
          {hint}
        </span>
      )}
      {extra &&
        (extra.href ? (
          <ActionLink action={extra} busy={busy} className="p-button-text" />
        ) : (
          <AppButton
            text
            label={extra.label}
            icon={extra.icon}
            type={extra.type}
            form={extra.form}
            aria-describedby={extra.describedBy}
            disabled={busy || extra.disabled}
            onClick={extra.onClick}
          />
        ))}
      <AppButton
        variant="secondary"
        label={exitLabel}
        disabled={busy}
        onClick={exit?.onClick ?? onHide}
      />
      {primary &&
        (primary.href ? (
          <ActionLink action={primary} busy={busy} spinner={primary.loading ?? busy} className="lotus-btn-primary" />
        ) : (
          <AppButton
            // `key` pelo tipo: o Editar (`button`) e o Salvar (`submit`) do
            // `CrudDialog` ocupam este mesmo lugar; sem ela o React reaproveita
            // o nó, ele vira `submit` dentro do próprio clique e o navegador
            // envia o form (clicar em Editar salvava).
            key={primary.type ?? 'button'}
            variant={primary.severity ? undefined : 'primary'}
            severity={primary.severity}
            label={primary.label}
            icon={primary.icon}
            type={primary.type}
            form={primary.form}
            aria-describedby={primary.describedBy}
            disabled={primary.disabled || busy}
            loading={primary.loading ?? busy}
            onClick={primary.onClick}
          />
        ))}
    </div>
  )
}
