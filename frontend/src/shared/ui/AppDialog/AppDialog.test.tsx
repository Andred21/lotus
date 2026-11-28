import { beforeAll, describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import i18n from '@shared/config/i18n'
import { AppIcon } from '../AppIcon'
import { AppDialog } from './AppDialog'

// O idioma da INTERFACE, nao o do runtime: em jsdom o detector resolve pelo
// `navigator.language` (en-US), e o defeito medido no gate do BD-16 e
// justamente um rotulo ingles aparecendo numa interface em espanhol.
beforeAll(async () => {
  await i18n.changeLanguage('es-CL')
})

describe('AppDialog', () => {
  it('os DOIS botoes do cabecalho se anunciam no idioma da interface', () => {
    // O de maximizar ja tinha nome traduzido; o de FECHAR caia no
    // `localeOption('close')` do Prime (`dialog.cjs.js:835`), isto e "Close",
    // em todo dialogo da aplicacao.
    render(<AppDialog size="lg" visible header="Nuevo cliente" onHide={() => {}} />)

    expect(screen.getByRole('button', { name: 'Cerrar' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Maximizar diálogo' })).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Close' })).toBeNull()
  })

  it('o pt do chamador sobrevive ao pin do wrapper', () => {
    // mergePt funde chave a chave: quem customiza o botao de fechar nao apaga o
    // nome acessivel, e o pin nao apaga a customizacao dele.
    render(
      <AppDialog
        size="lg"
        visible
        header="Nuevo cliente"
        onHide={() => {}}
        pt={{ closeButton: { className: 'marcador-do-chamador' } }}
      />,
    )

    const fechar = screen.getByRole('button', { name: 'Cerrar' })
    expect(fechar.className).toContain('marcador-do-chamador')
  })
})

/** Bloco 64: o SVG interno que o Prime desenha sozinho (fechar, maximizar) é do registro Phosphor. */
describe('AppDialog — ícones internos', () => {
  const phosphor = (el: Element | null) => {
    const svg = el?.querySelector('svg')
    expect(svg).not.toBeNull()
    expect(svg?.classList.contains('p-icon')).toBe(false)
  }

  it('usa ícone Phosphor no botão de fechar', () => {
    render(<AppDialog size="lg" visible header="Diálogo" onHide={() => {}} />)

    phosphor(screen.getByRole('button', { name: 'Cerrar' }))
  })

  it('usa ícone Phosphor no botão de maximizar, e no de restaurar depois do clique', () => {
    render(<AppDialog size="lg" visible header="Diálogo" onHide={() => {}} />)

    phosphor(screen.getByRole('button', { name: 'Maximizar diálogo' }))
    fireEvent.click(screen.getByRole('button', { name: 'Maximizar diálogo' }))
    phosphor(screen.getByRole('button', { name: 'Restaurar diálogo' }))
  })
})

/** §7.5: o ícone do cabeçalho é clicável, então sai em bold — nunca no regular. */
describe('AppDialog — peso dos ícones do cabeçalho', () => {
  const caminho = (el: Element | null) => el?.querySelector('path')?.getAttribute('d')
  const glifo = (name: 'close' | 'maximize' | 'minimize', weight: 'bold' | 'regular') =>
    caminho(render(<AppIcon name={name} weight={weight} />).container)

  it('fechar, maximizar e restaurar renderizam o glifo bold', () => {
    render(<AppDialog size="lg" visible header="Diálogo" onHide={() => {}} />)

    const fechar = screen.getByRole('button', { name: 'Cerrar' })
    expect(caminho(fechar)).toBe(glifo('close', 'bold'))
    expect(caminho(fechar)).not.toBe(glifo('close', 'regular'))

    const maximizar = screen.getByRole('button', { name: 'Maximizar diálogo' })
    expect(caminho(maximizar)).toBe(glifo('maximize', 'bold'))
    expect(caminho(maximizar)).not.toBe(glifo('maximize', 'regular'))

    fireEvent.click(maximizar)
    const restaurar = screen.getByRole('button', { name: 'Restaurar diálogo' })
    expect(caminho(restaurar)).toBe(glifo('minimize', 'bold'))
    expect(caminho(restaurar)).not.toBe(glifo('minimize', 'regular'))
  })
})

/** Bloco 43, spec §4.1: o tamanho decide o teto de largura e se maximiza. */
describe('AppDialog — tamanho', () => {
  it.each([
    ['sm', 'max-w-[32rem]'],
    ['md', 'max-w-[48rem]'],
    ['lg', 'max-w-[84rem]'],
  ] as const)('%s crava o teto %s e a moldura navy', (size, teto) => {
    render(<AppDialog size={size} visible header="Diálogo" onHide={() => {}} />)

    const raiz = document.querySelector('.p-dialog')
    expect(raiz?.className).toContain('w-[95vw]')
    expect(raiz?.className).toContain(teto)
    expect(raiz?.className).toContain('lotus-dialog')
  })

  it.each(['sm', 'md'] as const)('%s não maximiza', (size) => {
    render(<AppDialog size={size} visible header="Diálogo" onHide={() => {}} />)

    expect(document.querySelector('.p-dialog-header-maximize')).toBeNull()
    expect(screen.getByRole('button', { name: 'Cerrar' })).toBeTruthy()
  })

  it('lg maximiza', () => {
    render(<AppDialog size="lg" visible header="Diálogo" onHide={() => {}} />)

    expect(screen.getByRole('button', { name: 'Maximizar diálogo' })).toBeTruthy()
  })

  it('o lg maximizado não fica preso ao teto', () => {
    render(<AppDialog size="lg" visible header="Diálogo" onHide={() => {}} />)

    expect(document.querySelector('.p-dialog')?.className).toContain('[&.p-dialog-maximized]:max-w-none')
  })

  it('lg cresce em degraus: 95vw, 85vw a partir de sm, 70vw a partir de lg', () => {
    render(<AppDialog size="lg" visible header="Diálogo" onHide={() => {}} />)

    const classe = document.querySelector('.p-dialog')?.className
    for (const c of ['w-[95vw]', 'sm:w-[85vw]', 'lg:w-[70vw]', 'max-w-[84rem]']) {
      expect(classe).toContain(c)
    }
  })

  it.each(['sm', 'md'] as const)('%s não ganha os degraus do lg', (size) => {
    render(<AppDialog size={size} visible header="Diálogo" onHide={() => {}} />)

    const classe = document.querySelector('.p-dialog')?.className
    expect(classe).not.toContain('sm:w-[85vw]')
    expect(classe).not.toContain('lg:w-[70vw]')
  })

  it('o corpo tem o mesmo respiro em cima e embaixo', () => {
    render(<AppDialog size="md" visible header="Diálogo" onHide={() => {}} />)

    const classe = document.querySelector('.p-dialog-content')?.className
    expect(classe).toContain('pt-6')
    expect(classe).toContain('pb-6')
    expect(classe).not.toContain('pt-2')
  })

  it('o footer navy tem respiro em cima e embaixo', () => {
    render(<AppDialog size="md" visible header="Diálogo" footer={<span>rodapé</span>} onHide={() => {}} />)

    expect(document.querySelector('.p-dialog-footer')?.className).toContain('py-3')
  })

  it('o chamador não religa o maximizar fora do lg', () => {
    // @ts-expect-error -- `maximizable` saiu do tipo: quem decide é o tamanho.
    render(<AppDialog size="sm" maximizable visible header="Diálogo" onHide={() => {}} />)

    expect(document.querySelector('.p-dialog-header-maximize')).toBeNull()
  })
})
