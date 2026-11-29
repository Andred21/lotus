import { IconGlyph } from './IconGlyph'
import type { IconName } from './icons'

export interface AppIconProps {
  name: IconName
  /** `regular` informa; `bold` é o peso de ação (decidido por quem é dono do controle); `fill` marca o selecionado. */
  weight?: 'regular' | 'bold' | 'fill'
  /** `action` (22px) é o só-ícone; `md` (20px) acompanha rótulo, aba e menu lateral. */
  size?: 'sm' | 'md' | 'action' | 'lg'
  /** Com `label` o ícone é uma imagem nomeada; sem ele é decorativo (`aria-hidden`). */
  label?: string
  className?: string
}

/**
 * Ícone do Lotus: um Phosphor atrás do registro `IconName` (única porta;
 * feature nunca importa `@phosphor-icons/react`). A cor vem do texto
 * (`currentColor`, que o Phosphor já usa por padrão); não há prop de cor — o
 * matiz por tipo de arquivo entra por `renderIcon`/`primeIcon` (`fileHue`).
 */
export function AppIcon({ name, weight, size, label, className }: AppIconProps) {
  return <IconGlyph name={name} weight={weight} size={size} label={label} className={className} />
}
