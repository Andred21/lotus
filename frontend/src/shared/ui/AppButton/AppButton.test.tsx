import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { AppButton } from './AppButton'
import { AppIcon } from '../AppIcon'
import { appButtonStyles } from './style'

/**
 * O vocabulário nomeia PAPEL, não aparência. `brandIcon` era o nome do
 * só-ícone e virou a CTA do produto em 17 sítios com `label=`, enquanto
 * `brandLabel` — o nome que sugeria rótulo — sobrou em 2 (achado B1 do audit de
 * 2026-08-26). Nome que mente faz a próxima CTA nascer no variant errado.
 */
describe('vocabulário de botão', () => {
  it('as chaves são os cinco papéis, e os nomes velhos não voltam', () => {
    expect(Object.keys(appButtonStyles).sort()).toEqual(
      ['compact', 'iconToggle', 'noSurface', 'primary', 'shell'],
    )
  })

  /** B-5 (D4): o header é azul-poste nos dois temas (Fixed Dial Rule). Um
   * controle com `dark:` troca de cara sobre uma superfície que não troca. */
  it('variante shell não tem classe dark:', () => {
    expect(appButtonStyles.shell).not.toContain('dark:')
    // 50%, não 40%: a 40% a borda mede 2,80:1 sobre o navy (piso de controle 3:1);
    // 50% mede 3,58:1 em repouso e 3,06:1 sobre o hover (branco a 10%).
    expect(appButtonStyles.shell).toContain('border-[var(--shell-ink)]/50')
    expect(appButtonStyles.shell).toContain('text-[var(--shell-ink)]')
    expect(appButtonStyles.shell).toContain('hover:bg-white/10')
  })

  /**
   * A promessa da D3: o rename NÃO mexe na cascata dos 17 sítios. `primary`
   * herda o padding e o tamanho de fonte do `.p-button` do Lara-Lotus
   * (0.75rem 1.25rem, 1rem) porque não declara os seus. Declarar padding aqui
   * encolheria as 17 CTAs — foi o que a medição do desenho pegou, contra o
   * "byte-idêntico" que o audit supôs sem medir.
   */
  it('`primary` não declara padding nem tamanho de fonte — herda o tema', () => {
    expect(appButtonStyles.primary).not.toMatch(/\b(p|px|py|pt|pb|pl|pr)-/)
    expect(appButtonStyles.primary).not.toMatch(/\btext-(xs|sm|base|lg|xl)\b/)
  })

  /** `iconToggle` é a MESMA superfície de `primary`: o que os separa é o papel
   * (toggle de tema e de colapso não têm rótulo), não a grafia. */
  it('`iconToggle` e `primary` compartilham a grafia', () => {
    expect(appButtonStyles.iconToggle).toBe(appButtonStyles.primary)
  })

  /** `compact` é o único que aperta a geometria — é o seletor de idioma e o
   * "Aprobar" dentro da linha de cotação, onde o botão do tema não cabe. */
  it('`compact` aperta padding e fonte, e só ele', () => {
    expect(appButtonStyles.compact).toContain('px-3 py-2.5 text-sm')
  })
})

/**
 * Q-1 do review do bloco 40. `<button>` sem `type` vale `submit` dentro de um
 * `<form>`, e o `Button` do PrimeReact não declara `type`: os botões internos de
 * um componente de `shared/ui` (Ver, Confirmar, Cancelar da firma) enviavam o
 * form do chamador e gravavam nome e cargo da gerente sem o Guardar. O botão
 * nasce `button`; quem envia declara `submit`.
 */
describe('AppButton — tipo do botão', () => {
  it('sem `type` nasce `button` e não envia o form que o contém', () => {
    const enviar = vi.fn((e: { preventDefault: () => void }) => e.preventDefault())
    render(<form onSubmit={enviar}><AppButton label="Ver" /></form>)

    const botao = screen.getByRole('button', { name: 'Ver' })
    expect(botao.getAttribute('type')).toBe('button')
    fireEvent.click(botao)
    expect(enviar).not.toHaveBeenCalled()
  })

  it('`type="submit"` explícito vence o padrão e envia', () => {
    const enviar = vi.fn((e: { preventDefault: () => void }) => e.preventDefault())
    render(<form onSubmit={enviar}><AppButton type="submit" label="Guardar" /></form>)

    fireEvent.click(screen.getByRole('button', { name: 'Guardar' }))
    expect(enviar).toHaveBeenCalledTimes(1)
  })
})

/** D3/D4 do bloco 68: o ícone de botão é bold (peso de ação); só-ícone mede 22px. */
describe('AppButton — peso e tamanho do ícone', () => {
  const desenho = (weight: 'regular' | 'bold' | 'fill', size: 'md' | 'action' = 'md') =>
    render(<AppIcon name="check" weight={weight} size={size} />).container.querySelector('svg')?.innerHTML

  it('ícone de botão com rótulo sai bold e 20px', () => {
    const { container } = render(<AppButton label="Guardar" icon="check" />)
    const svg = container.querySelector('button svg')

    expect(svg?.getAttribute('width')).toBe('20')
    expect(svg?.innerHTML).toBe(desenho('bold'))
  })

  it('só-ícone sai bold, 22px e com p-button-icon-only', () => {
    const { container } = render(<AppButton icon="check" aria-label="Aprobar" />)
    const svg = container.querySelector('button svg')

    expect(container.querySelector('button')?.className).toContain('p-button-icon-only')
    expect(svg?.getAttribute('width')).toBe('22')
    expect(svg?.innerHTML).toBe(desenho('bold', 'action'))
  })

  it('iconWeight fill pinta o selecionado de um alternador', () => {
    const { container } = render(<AppButton label="Activos" icon="check" iconWeight="fill" />)

    expect(container.querySelector('button svg')?.innerHTML).toBe(desenho('fill'))
  })

  it('só-ícone em loading segue p-button-icon-only e o spinner sai regular', () => {
    const { container } = render(<AppButton icon="check" aria-label="Aprobar" loading />)
    const svg = container.querySelector('button svg')
    const spinner = render(<AppIcon name="spinner" weight="regular" size="action" className="animate-spin -my-0.5" />)

    expect(container.querySelector('button')?.className).toContain('p-button-icon-only')
    expect(svg?.getAttribute('class')).toContain('animate-spin')
    expect(svg?.innerHTML).toBe(spinner.container.querySelector('svg')?.innerHTML)
  })

  it('só-ícone disabled segue p-button-icon-only', () => {
    const { container } = render(<AppButton icon="check" aria-label="Aprobar" disabled />)

    expect(container.querySelector('button')?.className).toContain('p-button-icon-only')
    expect(container.querySelector('button svg')?.getAttribute('width')).toBe('22')
  })

  it('filho elemento é conteúdo, não só-ícone: o ícone da prop fica a 20px', () => {
    const { container } = render(<AppButton icon="check"><span>Algo</span></AppButton>)

    expect(container.querySelector('button svg')?.getAttribute('width')).toBe('20')
  })
})
