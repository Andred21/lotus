import { beforeAll, describe, expect, it } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { vi } from 'vitest'
import i18n from '@shared/config/i18n'
import { AppIcon } from '../AppIcon'
import { AppDialog } from './AppDialog'

// O idioma da INTERFACE, nao o do runtime: em jsdom o detector resolve pelo
// `navigator.language` (en-US), e o defeito medido no gate do BD-16 e
// justamente um rotulo ingles aparecendo numa interface em espanhol.
beforeAll(async () => {
  await i18n.changeLanguage('es-CL')
})

// Desde o bloco 69 o rodapé sempre traz uma saída "Cerrar" (ou "Cancelar"): o X do
// header se consulta pelo escopo dele, senão o nome acessível casa com dois botões.
const fecharDoHeader = () =>
  within(document.querySelector('.p-dialog-header') as HTMLElement).getByRole('button', { name: 'Cerrar' })

describe('AppDialog', () => {
  it('os DOIS botoes do cabecalho se anunciam no idioma da interface', () => {
    // O de maximizar ja tinha nome traduzido; o de FECHAR caia no
    // `localeOption('close')` do Prime (`dialog.cjs.js:835`), isto e "Close",
    // em todo dialogo da aplicacao.
    render(<AppDialog size="lg" visible header="Nuevo cliente" onHide={() => {}} />)

    expect(fecharDoHeader()).toBeTruthy()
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

    const fechar = fecharDoHeader()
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

    phosphor(fecharDoHeader())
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

    const fechar = fecharDoHeader()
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
    expect(fecharDoHeader()).toBeTruthy()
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
    render(<AppDialog size="md" visible header="Diálogo" onHide={() => {}} />)

    expect(document.querySelector('.p-dialog-footer')?.className).toContain('py-3')
  })

  it('o chamador não religa o maximizar fora do lg', () => {
    // @ts-expect-error -- `maximizable` saiu do tipo: quem decide é o tamanho.
    render(<AppDialog size="sm" maximizable visible header="Diálogo" onHide={() => {}} />)

    expect(document.querySelector('.p-dialog-header-maximize')).toBeNull()
  })
})

/** Bloco 69, spec §6.1: o rodapé nasce de `actions`, na ordem e nos papéis do bloco 68. */
describe('AppDialog — rodapé por actions', () => {
  const textos = (el: Element | null) =>
    Array.from(el?.querySelectorAll('button, a, [data-hint]') ?? []).map((n) => n.textContent?.trim())

  it('rodapé sempre presente: sem actions, mostra só Cerrar secondary que chama onHide', () => {
    const onHide = vi.fn()
    render(<AppDialog size="sm" visible header="Diálogo" onHide={onHide} />)

    const rodape = document.querySelector('.p-dialog-footer')
    expect(rodape).not.toBeNull()
    const botoes = rodape!.querySelectorAll('button')
    expect(botoes).toHaveLength(1)
    expect(botoes[0].textContent).toBe('Cerrar')
    expect(botoes[0].className).toContain('lotus-btn-secondary')
    fireEvent.click(botoes[0])
    expect(onHide).toHaveBeenCalledTimes(1)
  })

  it('com primary, a saída default é Cancelar; ordem hint, extra, exit, primary', () => {
    render(
      <AppDialog
        size="sm"
        visible
        header="Diálogo"
        onHide={() => {}}
        actions={{
          hint: <span data-hint>3 filas</span>,
          extra: { label: 'Plantilla', icon: 'download', onClick: () => {} },
          primary: { label: 'Guardar', icon: 'check', onClick: () => {} },
        }}
      />,
    )

    expect(textos(document.querySelector('.p-dialog-footer'))).toEqual([
      '3 filas',
      'Plantilla',
      'Cancelar',
      'Guardar',
    ])
  })

  it('saída é secondary e extra é text', () => {
    render(
      <AppDialog
        size="sm"
        visible
        header="Diálogo"
        onHide={() => {}}
        actions={{
          extra: { label: 'Plantilla', icon: 'download' },
          primary: { label: 'Guardar', icon: 'check' },
        }}
      />,
    )

    const rodape = document.querySelector('.p-dialog-footer')!
    const saida = screen.getByRole('button', { name: 'Cancelar' })
    const extra = screen.getByRole('button', { name: 'Plantilla' })
    const primario = screen.getByRole('button', { name: 'Guardar' })
    expect(rodape.contains(saida)).toBe(true)
    expect(saida.className).toContain('lotus-btn-secondary')
    expect(extra.className).toContain('p-button-text')
    expect(extra.className).not.toContain('lotus-btn-secondary')
    expect(primario.className).toContain('lotus-btn-primary')
  })

  it('o rótulo e o onClick da saída são do chamador', () => {
    const onExit = vi.fn()
    const onHide = vi.fn()
    render(
      <AppDialog
        size="sm"
        visible
        header="Diálogo"
        onHide={onHide}
        actions={{ exit: { label: 'Seguir editando', onClick: onExit } }}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Seguir editando' }))
    expect(onExit).toHaveBeenCalledTimes(1)
    expect(onHide).not.toHaveBeenCalled()
  })

  it('busy: sem botão de fechar no header, Esc não chama onHide, saída e extra disabled, primário com p-button-loading', () => {
    const onHide = vi.fn()
    render(
      <AppDialog
        size="sm"
        visible
        busy
        header="Diálogo"
        onHide={onHide}
        actions={{
          extra: { label: 'Plantilla', icon: 'download' },
          primary: { label: 'Guardar', icon: 'check' },
        }}
      />,
    )

    expect(document.querySelector('.p-dialog-header-close')).toBeNull()
    fireEvent.keyDown(document, { key: 'Escape' })
    fireEvent.keyDown(document.querySelector('.p-dialog')!, { key: 'Escape' })
    expect(onHide).not.toHaveBeenCalled()
    expect((screen.getByRole('button', { name: 'Cancelar' }) as HTMLButtonElement).disabled).toBe(true)
    expect((screen.getByRole('button', { name: 'Plantilla' }) as HTMLButtonElement).disabled).toBe(true)
    expect(document.querySelector('.p-dialog-footer .p-button-loading')).not.toBeNull()
  })

  it('sem busy, o primário não carrega e o botão de fechar existe', () => {
    render(
      <AppDialog
        size="sm"
        visible
        header="Diálogo"
        onHide={() => {}}
        actions={{ primary: { label: 'Guardar', icon: 'check' } }}
      />,
    )

    expect(document.querySelector('.p-button-loading')).toBeNull()
    expect(document.querySelector('.p-dialog-header-close')).not.toBeNull()
  })

  it('primary.severity="danger" pinta p-button-danger e não o primário de marca', () => {
    render(
      <AppDialog
        size="xs"
        visible
        header="Diálogo"
        onHide={() => {}}
        actions={{ primary: { label: 'Revocar', icon: 'check', severity: 'danger' } }}
      />,
    )

    const primario = screen.getByRole('button', { name: 'Revocar' })
    expect(primario.className).toContain('p-button-danger')
    expect(primario.className).not.toContain('lotus-btn-primary')
  })

  it('primary com href renderiza <a> com download', () => {
    render(
      <AppDialog
        size="lg"
        visible
        header="Diálogo"
        onHide={() => {}}
        actions={{
          primary: { label: 'Descargar', icon: 'download', href: 'https://s3.test/a.pdf', download: true },
        }}
      />,
    )

    const link = screen.getByRole('link', { name: 'Descargar' })
    expect(link.getAttribute('href')).toBe('https://s3.test/a.pdf')
    expect(link.hasAttribute('download')).toBe(true)
    expect(link.className).toContain('lotus-btn-primary')
  })

  it('busy: extra com href apaga como o extra de botão (aria-disabled, sem href, sem spinner)', () => {
    render(
      <AppDialog
        size="lg"
        visible
        busy
        header="Diálogo"
        onHide={() => {}}
        actions={{
          extra: { label: 'Plantilla', icon: 'download', href: 'https://s3.test/p.xlsx', download: true },
          primary: { label: 'Guardar', icon: 'check' },
        }}
      />,
    )

    const extra = screen.getByText('Plantilla').closest('a') as HTMLAnchorElement
    expect(extra.getAttribute('aria-disabled')).toBe('true')
    expect(extra.hasAttribute('href')).toBe(false)
    expect(extra.querySelector('.animate-spin')).toBeNull()
    // o spinner é só do primário
    expect(document.querySelectorAll('.p-button-loading')).toHaveLength(1)
  })

  it('primary.loading substitui busy só no spinner: em busy, loading=false mantém o primário desabilitado e sem spinner', () => {
    render(
      <AppDialog
        size="sm"
        visible
        busy
        header="Diálogo"
        onHide={() => {}}
        actions={{ primary: { label: 'Guardar', icon: 'check', loading: false } }}
      />,
    )

    const primario = screen.getByRole('button', { name: /Guardar/ }) as HTMLButtonElement
    expect(primario.disabled).toBe(true)
    expect(primario.className).not.toContain('p-button-loading')
  })

  it('ActionLink apagado (busy ou disabled) não dispara onClick nem leva href', () => {
    const onClick = vi.fn()
    const { rerender } = render(
      <AppDialog
        size="lg"
        visible
        busy
        header="Diálogo"
        onHide={() => {}}
        actions={{ extra: { label: 'Plantilla', icon: 'download', href: 'https://s3.test/p.xlsx', onClick } }}
      />,
    )
    fireEvent.click(screen.getByText('Plantilla').closest('a') as HTMLAnchorElement)
    expect(onClick).not.toHaveBeenCalled()

    rerender(
      <AppDialog
        size="lg"
        visible
        header="Diálogo"
        onHide={() => {}}
        actions={{ primary: { label: 'Baixar', icon: 'download', href: 'https://s3.test/a.pdf', disabled: true, onClick } }}
      />,
    )
    fireEvent.click(screen.getByText('Baixar').closest('a') as HTMLAnchorElement)
    expect(onClick).not.toHaveBeenCalled()
  })

  it('ActionLink ativo continua chamando onClick', () => {
    const onClick = vi.fn()
    render(
      <AppDialog
        size="sm"
        visible
        header="Diálogo"
        onHide={() => {}}
        actions={{ primary: { label: 'Baixar', icon: 'download', href: 'https://s3.test/a.pdf', onClick } }}
      />,
    )
    fireEvent.click(screen.getByText('Baixar').closest('a') as HTMLAnchorElement)
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('o primário submit amarra o form e o aria-describedby do chamador', () => {
    render(
      <AppDialog
        size="sm"
        visible
        header="Diálogo"
        onHide={() => {}}
        actions={{
          primary: { label: 'Guardar', icon: 'check', type: 'submit', form: 'f1', describedBy: 'motivo', disabled: true },
        }}
      />,
    )

    const primario = screen.getByRole('button', { name: 'Guardar' }) as HTMLButtonElement
    expect(primario.type).toBe('submit')
    expect(primario.getAttribute('form')).toBe('f1')
    expect(primario.getAttribute('aria-describedby')).toBe('motivo')
    expect(primario.disabled).toBe(true)
  })

  it('rodapé à mão não compila: footer saiu do tipo do AppDialog', () => {
    // O que prende é o `tsc` (pnpm build): sem `footer` no tipo, o
    // `@ts-expect-error` abaixo é consumido; com ele de volta, o build reprova
    // por "Unused '@ts-expect-error'". Em runtime o AppDialog ignora a prop.
    render(
      <AppDialog
        size="sm"
        visible
        header="Diálogo"
        onHide={() => {}}
        // @ts-expect-error footer saiu do tipo: o rodapé é desenhado por `actions`
        footer={<span>legado</span>}
      />,
    )

    expect(screen.queryByText('legado')).toBeNull()
    expect(
      within(document.querySelector('.p-dialog-footer') as HTMLElement).getByRole('button', { name: 'Cerrar' }),
    ).toBeTruthy()
  })

  it('rodapé não se contorna por `content`: o modo headless do Prime saiu do tipo', () => {
    // Só tipo, como o `footer`: o `tsc` (pnpm build) prende. Com `content` de volta
    // no tipo, o `@ts-expect-error` abaixo não é consumido e o build reprova. Não
    // se renderiza: em runtime o Prime entraria em modo headless.
    const _contorno = (
      <AppDialog
        size="sm"
        visible
        header="Diálogo"
        onHide={() => {}}
        // @ts-expect-error content saiu do tipo: o modo headless descartaria o rodapé
        content={() => <span>headless</span>}
      />
    )
    expect(_contorno).toBeTruthy()
  })

  it('size xs: root com max-w-[28rem], sem botão de maximizar', () => {
    render(<AppDialog size="xs" visible header="Diálogo" onHide={() => {}} />)

    expect(document.querySelector('.p-dialog')?.className).toContain('max-w-[28rem]')
    expect(document.querySelector('.p-dialog-header-maximize')).toBeNull()
  })
})
