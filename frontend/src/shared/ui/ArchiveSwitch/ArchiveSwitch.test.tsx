import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { AppIcon, type IconName } from '../AppIcon'
import { ArchiveSwitch } from './ArchiveSwitch'

const ATIVOS = /^(archive\.active|Activos|Ativos|Active)$/i
const ARQUIVADOS = /^(archive\.archived|Archivados|Arquivados|Archived)$/i

/** O SVG que o `AppIcon` desenha para o nome e o peso: a comparação é pelo desenho, não por classe. */
const desenho = (name: IconName, weight: 'bold' | 'fill') =>
  render(<AppIcon name={name} weight={weight} />).container.querySelector('svg')?.innerHTML

// Sem `globals` no vitest, a limpeza do RTL não é automática — sem ela o
// segundo `render` acha os botões do primeiro.

describe('ArchiveSwitch', () => {
  it('marca o modo corrente e avisa a troca', () => {
    const onChange = vi.fn()
    render(<ArchiveSwitch value="active" onChange={onChange} />)

    const arquivados = screen.getByRole('button', {
      name: /^(archive\.archived|Archivados|Arquivados|Archived)$/i,
    })
    fireEvent.click(arquivados)

    expect(onChange).toHaveBeenCalledWith('archived')
  })

  it('não avisa quando clicam no modo que já está ativo', () => {
    const onChange = vi.fn()
    render(<ArchiveSwitch value="active" onChange={onChange} />)

    const ativos = screen.getByRole('button', {
      name: /^(archive\.active|Activos|Ativos|Active)$/i,
    })
    fireEvent.click(ativos)

    expect(onChange).not.toHaveBeenCalled()
  })

  /**
   * f1 UI-01 (run de 2026-08-28): o lado selecionado era `AppButton` sem papel,
   * isto é, o `.p-button` preenchido do Lara — a MESMA tinta da CTA. Filtro não
   * disputa com ação primária: o selecionado é o secundário, o outro é terciário,
   * e o único de marca na barra segue sendo a CTA.
   */
  it('o selecionado é secondary com ícone fill', () => {
    render(<ArchiveSwitch value="archived" onChange={() => {}} />)

    const arquivados = screen.getByRole('button', { name: ARQUIVADOS })
    expect(arquivados.className).toContain('lotus-btn-secondary')
    expect(arquivados.className).not.toContain('p-button-outlined')
    expect(arquivados.querySelector('svg')?.innerHTML).toBe(desenho('archive', 'fill'))
  })

  it('o outro é text com ícone bold, sem plain nem tinta própria', () => {
    render(<ArchiveSwitch value="archived" onChange={() => {}} />)

    const ativos = screen.getByRole('button', { name: ATIVOS })
    expect(ativos.className).toContain('p-button-text')
    expect(ativos.className).not.toContain('lotus-btn-secondary')
    expect(ativos.className).not.toContain('p-button-plain')
    expect(ativos.className).not.toContain('text-[var(--text-color)]')
    expect(ativos.querySelector('svg')?.innerHTML).toBe(desenho('checkCircle', 'bold'))
  })

  it('Ativos mostra checkCircle e Arquivados mostra archive, nos dois estados', () => {
    const { rerender } = render(<ArchiveSwitch value="active" onChange={() => {}} />)
    expect(screen.getByRole('button', { name: ATIVOS }).querySelector('svg')?.innerHTML).toBe(
      desenho('checkCircle', 'fill'),
    )
    expect(screen.getByRole('button', { name: ARQUIVADOS }).querySelector('svg')?.innerHTML).toBe(
      desenho('archive', 'bold'),
    )

    rerender(<ArchiveSwitch value="archived" onChange={() => {}} />)
    expect(screen.getByRole('button', { name: ATIVOS }).querySelector('svg')?.innerHTML).toBe(
      desenho('checkCircle', 'bold'),
    )
  })

  it('switch de arquivados expõe aria-pressed', () => {
    const { rerender } = render(<ArchiveSwitch value="active" onChange={() => {}} />)
    const ativos = () => screen.getByRole('button', { name: /^(archive\.active|Activos|Ativos|Active)$/i })
    const arquivados = () => screen.getByRole('button', { name: /^(archive\.archived|Archivados|Arquivados|Archived)$/i })

    expect(ativos().getAttribute('aria-pressed')).toBe('true')
    expect(arquivados().getAttribute('aria-pressed')).toBe('false')
    expect(screen.getByRole('group').getAttribute('aria-label')).toBeTruthy()

    rerender(<ArchiveSwitch value="archived" onChange={() => {}} />)
    expect(ativos().getAttribute('aria-pressed')).toBe('false')
    expect(arquivados().getAttribute('aria-pressed')).toBe('true')
  })

  /** UI-02 da passada da Task 9: com o ícone os dois botões somam 262px (Activos 116, Archivados
   * 142) e o espaço do slot `end` da toolbar, a 390, é 229. O grupo não quebrava nem encolhia e,
   * num contêiner `justify-end`, vazava 17px para a ESQUERDA, cortando a borda do primeiro botão.
   * Em jsdom não há layout; o que se guarda é a classe que o prende ao espaço do pai e o deixa
   * quebrar linha. */
  it('o grupo respeita a largura do pai e quebra linha em vez de vazar', () => {
    render(<ArchiveSwitch value="active" onChange={() => {}} />)

    const classes = screen.getByRole('group').className.split(/\s+/)
    expect(classes).toContain('flex-wrap')
    expect(classes).toContain('max-w-full')
  })
})
