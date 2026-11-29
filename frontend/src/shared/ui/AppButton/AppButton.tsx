import { Button as PrimeButton } from 'primereact/button'
import type { ButtonProps } from 'primereact/button'
import { primeIcon, type IconProp } from '../AppIcon'
import { appButtonStyles, type AppButtonVariant } from './style'

export interface AppButtonProps extends Omit<ButtonProps, 'icon' | 'loadingIcon'> {
  /** Estilo nomeado (ver AppButton/style.ts). Combinável com `className`. */
  variant?: AppButtonVariant
  /** `IconName` do registro. */
  icon?: IconProp
  /** Default: o `spinner` do registro, girando. */
  loadingIcon?: IconProp
  /** Peso do ícone: `bold` (default, o peso de ação) ou `fill` para o SELECIONADO de um
   * alternador. Só `shared/ui` declara: em `features/**` a catraca `PESO_DE_ICONE_NO_SITIO`
   * reprova — o alternador é um componente de `shared/ui` que decide o estado. */
  iconWeight?: 'bold' | 'fill'
}

// Wrapper do Button do PrimeReact. O app inteiro importa daqui, nunca de
// 'primereact/button' direto. `variant` aplica um estilo do style.ts.
// Nasce `type="button"`: o Prime não declara `type`, e `<button>` sem ele vale
// `submit` dentro de um `<form>` do chamador (Q-1 do review do bloco 40).
// Quem envia declara `type="submit"`.
// Ícone em `bold` (peso de ação); SÓ-ÍCONE (sem `label` e sem `children`, a mesma
// condição do `p-button-icon-only` do Prime) mede 22px, e com rótulo segue 20px. O
// spinner do loading é regular (informa estado, não é ação) e herda o tamanho, para
// o botão não pular de largura ao carregar.
export function AppButton({
  variant,
  className,
  type = 'button',
  icon,
  loadingIcon,
  iconWeight = 'bold',
  ...props
}: AppButtonProps) {
  const soIcone = !props.label && !props.children
  const size = soIcone ? 'action' : 'md'
  // D16: o botão COM RÓTULO que entrega um arquivo pinta o ícone na cor do tipo; o
  // só-ícone fica na tinta de ação (na linha, vermelho já quer dizer perigo). Só no
  // SECUNDÁRIO, o único fundo onde o matiz é medido ≥ 3:1 (`tests/button-roles.test.ts`):
  // no primário, no compact e no preenchido do Lara ele mede ~1:1 e o ícone some (Q-2 do
  // review do bloco 68). Fora dele o ícone segue o rótulo.
  const fileHue = !soIcone && variant === 'secondary'
  const merged = [variant ? appButtonStyles[variant] : '', className]
    .filter(Boolean)
    .join(' ')

  return (
    <PrimeButton
      className={merged || undefined}
      type={type}
      {...props}
      icon={primeIcon(icon, '-my-0.5', { weight: iconWeight, size, fileHue })}
      loadingIcon={
        loadingIcon
          ? primeIcon(loadingIcon, '-my-0.5', { weight: 'regular', size })
          : primeIcon('spinner', 'animate-spin -my-0.5', { weight: 'regular', size })
      }
    />
  )
}
