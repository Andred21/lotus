import type { CSSProperties } from 'react'
import { ICONS } from './icons'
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
  /** Cor própria do glifo, por variável de tema (`FILE_TYPE_HUE`). Ausente, vale o texto. */
  color?: string
}

// Escala do Lotus (a passada de 2026-11 subiu um degrau: o 16px de antes ficou pequeno).
const SIZES = { sm: 16, md: 20, action: 22, lg: 28 } as const

/**
 * Ícone do Lotus: um Phosphor atrás do registro `IconName` (única porta;
 * feature nunca importa `@phosphor-icons/react`). A cor vem do texto
 * (`currentColor`, que o Phosphor já usa por padrão).
 */
export function AppIcon({ name, weight = 'regular', size = 'md', label, className, color }: AppIconProps) {
  const Glyph = ICONS[name]
  const a11y = label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true as const }

  const style: CSSProperties | undefined = color ? { color } : undefined

  return <Glyph weight={weight} size={SIZES[size]} className={className} style={style} {...a11y} />
}
