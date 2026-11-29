import type { ReactNode } from 'react'
import type { AppIconProps } from './AppIcon'
import { FILE_TYPE_HUE } from './fileType'
import { IconGlyph } from './IconGlyph'
import type { IconProps } from '@phosphor-icons/react'
import { ICONS } from './icons'
import type { IconName } from './icons'

/** O que um wrapper de `shared/ui` aceita como ícone. */
export type IconProp = IconName

interface RenderIconOptions {
  weight?: AppIconProps['weight']
  size?: AppIconProps['size']
  className?: string
  /** Pinta o glifo com o matiz do tipo de arquivo (`FILE_TYPE_HUE`, variável de tema),
   * resolvido pelo nome. Nome sem matiz (zip, genérico) segue o texto. */
  fileHue?: boolean
}

/** `IconName` vira `AppIcon`; `undefined` não renderiza nada. */
export function renderIcon(icon: IconProp | undefined, opts: RenderIconOptions = {}): ReactNode {
  if (icon === undefined) return null
  const color = opts.fileHue ? FILE_TYPE_HUE[icon] : undefined
  return <IconGlyph name={icon} weight={opts.weight} size={opts.size} className={opts.className} color={color} />
}

interface PrimeSlotOptions {
  iconProps?: { className?: string }
  [extra: string]: unknown
}

/**
 * O mesmo ícone, na forma que os slots `icon` do PrimeReact (`Button`, `Tag`,
 * `Menu`, `FileUpload`) aceitam.
 * `IconName` vira função: nó solto perderia a classe do slot (`p-button-icon-left`,
 * que dá o espaço entre ícone e rótulo), e a função recebe `iconProps` para devolvê-la.
 * `opts` leva peso e tamanho: quem é dono do controle (`AppButton`, `AppMenu`,
 * `AppFileUpload`) decide, o sítio não.
 */
export function primeIcon(
  icon: IconProp | undefined,
  className?: string,
  opts: { weight?: AppIconProps['weight']; size?: AppIconProps['size']; fileHue?: boolean } = {},
) {
  if (icon === undefined) return icon
  return (options: PrimeSlotOptions) =>
    renderIcon(icon, {
      ...opts,
      className: [options.iconProps?.className, className].filter(Boolean).join(' ') || undefined,
    })
}

/**
 * Ícone INTERNO do PrimeReact (o SVG que ele desenha sozinho) trocado por um do
 * registro. O Prime chama a função com `iconProps` — a classe do slot
 * (`p-dropdown-clear-icon`, `p-paginator-icon`), os handlers (`onPointerUp` do
 * limpar), o `role`/`aria-label`/`tabIndex` do olho do `AppPassword` — e tudo
 * isso precisa pousar no `svg` que o substitui, senão o controle perde o clique
 * e o teclado. Daí o spread: `primeIcon` só repassa a classe, o que basta para
 * slot de `Button`, mas não para estes.
 *
 * `className` soma à classe do slot (o `animate-spin` do spinner). `px` é o
 * tamanho do ícone no slot (20 por padrão, o `md` do `AppIcon`; 16 no check):
 * o Phosphor não responde a `font-size`. `weight` é `regular` (informativo) por
 * padrão; slot clicável, como o olho do `AppPassword`, passa `bold`.
 */
export function primeSlotIcon(
  name: IconName,
  px = 20,
  className?: string,
  weight: AppIconProps['weight'] = 'regular',
) {
  const Glyph = ICONS[name]
  return (options: { iconProps?: object }) => {
    const props = (options.iconProps ?? {}) as IconProps
    // Decorativo, como o SVG do Prime — a menos que o slot seja um controle, que
    // chega com `role` (o olho) ou `aria-label` (o limpar do dropdown):
    // `aria-hidden` num `role="button"` o tira da árvore de acessibilidade.
    const decorative = props.role === undefined && props['aria-label'] === undefined
    const merged = [props.className, className].filter(Boolean).join(' ') || undefined
    return <Glyph weight={weight} size={px} aria-hidden={decorative || undefined} {...props} className={merged} />
  }
}
