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
  it('as chaves são primary, secondary, compact e noSurface, e shell e iconToggle não voltam', () => {
    expect(Object.keys(appButtonStyles).sort()).toEqual(
      ['compact', 'noSurface', 'primary', 'secondary'],
    )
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

  /** O secundário é o mesmo caso do primário: a geometria é do tema, não do papel. */
  it('`secondary` não declara padding nem tamanho de fonte — herda o tema', () => {
    expect(appButtonStyles.secondary).not.toMatch(/\b(p|px|py|pt|pb|pl|pr)-/)
    expect(appButtonStyles.secondary).not.toMatch(/\btext-(xs|sm|base|lg|xl)\b/)
  })

  /** A cor vem do CSS por classe de papel, não de utility: o escopo navy só consegue
   * redefinir o papel porque nenhuma utility de cor o fixa no botão. */
  it('primary, secondary e compact pintam por classe de papel, sem utility de cor', () => {
    expect(appButtonStyles.primary).toContain('lotus-btn-primary')
    expect(appButtonStyles.compact).toContain('lotus-btn-primary')
    expect(appButtonStyles.secondary).toContain('lotus-btn-secondary')
    for (const v of ['primary', 'secondary', 'compact'] as const) {
      expect(appButtonStyles[v]).not.toMatch(/\b(bg|text|border)-\[/)
    }
  })

  /** `compact` é o único que aperta a geometria — o "Aprobar" dentro da linha de
   * cotação e o salvar do editor de importação, onde o botão do tema não cabe. */
  it('`compact` aperta padding e fonte, e só ele', () => {
    expect(appButtonStyles.compact).toContain('px-3 py-2.5 text-sm')
    expect(appButtonStyles.primary).not.toContain('px-3 py-2.5 text-sm')
    expect(appButtonStyles.secondary).not.toContain('px-3 py-2.5 text-sm')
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
    // Sem pular de tamanho: o spinner herda os 22px do só-ícone.
    expect(svg?.getAttribute('width')).toBe('22')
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

/** D16/§6.7: o botão com rótulo que entrega um arquivo mostra o ícone do formato, na cor do
 * tipo; o só-ícone fica na tinta de ação (vermelho na linha já quer dizer perigo). */
describe('AppButton — cor do tipo de arquivo', () => {
  it('botão com rótulo e ícone filePdf pinta o ícone com var(--file-pdf)', () => {
    const { container } = render(<AppButton label="Manual PDF" icon="filePdf" variant="secondary" />)

    expect(container.querySelector('button svg')?.getAttribute('style')).toContain('var(--file-pdf)')
  })

  it('cada formato lê a própria variável, e o rótulo não é pintado', () => {
    const { container } = render(<AppButton label="Planilla" icon="fileSheet" variant="secondary" />)

    expect(container.querySelector('button svg')?.getAttribute('style')).toContain('var(--file-sheet)')
    expect(container.querySelector('button')?.getAttribute('style') ?? '').not.toContain('--file-')
  })

  it('só-ícone filePdf não pinta o tipo', () => {
    const { container } = render(<AppButton icon="filePdf" text aria-label="PDF" />)

    expect(container.querySelector('button svg')?.getAttribute('style') ?? '').not.toContain('--file-')
  })

  /** Q-2 do review do bloco 68: o matiz só foi medido (≥ 3:1) sobre as paradas do
   * secundário. No primário, no compact e no botão sem papel (o preenchido do Lara) ele mede
   * ~1:1 e o ícone some — ali o ícone segue o rótulo. */
  it.each([
    ['primary', { variant: 'primary' as const }],
    ['compact', { variant: 'compact' as const }],
    ['sem papel', {}],
    ['severidade cheia', { severity: 'danger' as const }],
  ])('fora do secundário o ícone de formato segue o rótulo (%s)', (_n, papel) => {
    const { container } = render(<AppButton label="Descargar PDF" icon="filePdf" {...papel} />)

    expect(container.querySelector('button svg')?.getAttribute('style') ?? '').not.toContain('--file-')
  })

  it('ícone sem cor de tipo (ZIP, verbo) segue o rótulo', () => {
    const zip = render(<AppButton label="ZIP" icon="fileZip" />).container.querySelector('button svg')
    const verbo = render(<AppButton label="Guardar" icon="check" />).container.querySelector('button svg')

    expect(zip?.getAttribute('style') ?? '').not.toContain('--file-')
    expect(verbo?.getAttribute('style') ?? '').not.toContain('--file-')
  })
})
