import type { IconName } from '../AppIcon'
import { severityTone } from '../AppTag/tones'

export type ConfirmDialogSeverity = 'confirm' | 'warning' | 'danger'

/** A pintura de cada severidade da confirmação (bloco 43, spec J3; bloco 69, D2):
 * o ícone circular no header navy, na cor do sinal — a faixa de 4px saiu. Fundo e
 * tinta do ícone são os do `AppTag` (`severityTone`), medidos pela régua UI-04.
 * `confirm` é verde (`success`, spec J11):
 * o botão de confirmar já veste a marca, e o ícone diz o TIPO da pergunta — um
 * azul ao lado do celeste leria como outro tom da mesma cor. */
export const confirmSeverityStyle: Record<
  ConfirmDialogSeverity,
  { icon: IconName; background: string; color: string }
> = {
  confirm: { icon: 'checkCircle', ...severityTone.success },
  warning: { icon: 'warning', ...severityTone.warning },
  danger: { icon: 'warningCircle', ...severityTone.danger },
}
