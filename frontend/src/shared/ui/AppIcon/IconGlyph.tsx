import type { CSSProperties } from 'react'
import { ICONS } from './icons'
import type { IconName } from './icons'

// Escala do Lotus (a passada de 2026-11 subiu um degrau: o 16px de antes ficou pequeno).
const SIZES = { sm: 16, md: 20, action: 22, lg: 28 } as const

export interface IconGlyphProps {
  name: IconName
  weight?: 'regular' | 'bold' | 'fill'
  size?: keyof typeof SIZES
  label?: string
  className?: string
  /** Cor do glifo, só da fonte única `FILE_TYPE_HUE`. INTERNO de `shared/ui`: fora do
   * barrel de propósito, para que `AppIcon` não ofereça cor livre às features. */
  color?: string
}

/** O glifo do registro, com o único ponto onde a cor entra. `AppIcon` o envolve sem `color`. */
export function IconGlyph({ name, weight = 'regular', size = 'md', label, className, color }: IconGlyphProps) {
  const Glyph = ICONS[name]
  const a11y = label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true as const }
  const style: CSSProperties | undefined = color ? { color } : undefined

  return <Glyph weight={weight} size={SIZES[size]} className={className} style={style} {...a11y} />
}
