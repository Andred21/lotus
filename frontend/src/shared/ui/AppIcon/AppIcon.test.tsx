import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { AppIcon } from './AppIcon'
import { ICONS } from './icons'

function svgOf(container: HTMLElement) {
  const svg = container.querySelector('svg')
  if (!svg) throw new Error('svg não renderizado')
  return svg
}

describe('AppIcon', () => {
  it('renderiza svg decorativo por padrão', () => {
    const { container } = render(<AppIcon name="close" />)
    const svg = svgOf(container)

    expect(svg.getAttribute('aria-hidden')).toBe('true')
    expect(svg.hasAttribute('role')).toBe(false)
  })

  it('com label vira imagem nomeada', () => {
    render(<AppIcon name="close" label="Cerrar" />)

    expect(screen.getByRole('img', { name: 'Cerrar' })).toBeTruthy()
  })

  it('weight fill repassa ao Phosphor', () => {
    const regular = render(<AppIcon name="check" />)
    const fill = render(<AppIcon name="check" weight="fill" />)

    expect(svgOf(fill.container).innerHTML).not.toBe(svgOf(regular.container).innerHTML)
  })

  it('weight bold repassa ao Phosphor', () => {
    const regular = render(<AppIcon name="check" />)
    const bold = render(<AppIcon name="check" weight="bold" />)
    const fill = render(<AppIcon name="check" weight="fill" />)

    expect(svgOf(bold.container).innerHTML).not.toBe(svgOf(regular.container).innerHTML)
    expect(svgOf(bold.container).innerHTML).not.toBe(svgOf(fill.container).innerHTML)
  })

  it('size action mede 22px', () => {
    const { container } = render(<AppIcon name="close" size="action" />)

    expect(svgOf(container).getAttribute('width')).toBe('22')
  })

  it('size md (padrão) mede 20px', () => {
    const { container } = render(<AppIcon name="close" />)

    expect(svgOf(container).getAttribute('width')).toBe('20')
  })

  it('size sm mede 16px e lg mede 28px', () => {
    const sm = render(<AppIcon name="close" size="sm" />)
    const lg = render(<AppIcon name="close" size="lg" />)

    expect(svgOf(sm.container).getAttribute('width')).toBe('16')
    expect(svgOf(lg.container).getAttribute('width')).toBe('28')
  })

  it('herda a cor do texto', () => {
    const { container } = render(<AppIcon name="close" />)

    expect(svgOf(container).getAttribute('fill')).toBe('currentColor')
  })

  it('repassa className ao svg', () => {
    const { container } = render(<AppIcon name="close" className="shrink-0" />)

    expect(svgOf(container).getAttribute('class')).toContain('shrink-0')
  })
})

describe('ICONS', () => {
  it('os nomes novos do bloco 68 estão no registro', () => {
    const novos = [
      'sidebarToggle', 'turma', 'people', 'document', 'documentAdd', 'student', 'redator', 'roles',
      'sliders', 'stamp', 'history', 'files', 'finish', 'exam', 'userRemove', 'fileZip',
    ]

    for (const nome of novos) expect(Object.keys(ICONS), nome).toContain(nome)
  })

  it('todo IconName resolve um componente', () => {
    const componentes = Object.values(ICONS)

    expect(Object.keys(ICONS).length).toBeGreaterThanOrEqual(50)
    for (const componente of componentes) {
      expect(['function', 'object']).toContain(typeof componente)
      expect(componente).not.toBeNull()
    }
  })
})

describe('AppIcon — cor', () => {
  it('a cor não é API pública: o tipo recusa e o runtime ignora', () => {
    // @ts-expect-error -- `color` saiu do tipo: cor de ícone vem do texto ou do tipo de arquivo.
    const { container } = render(<AppIcon name="close" color="#ff0000" />)

    expect(svgOf(container).hasAttribute('style')).toBe(false)
  })
})
