import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { AppIcon, type IconName } from '../AppIcon'
import { AppFileUpload } from './AppFileUpload'

/** O desenho de um ícone do registro, para comparar com o que o wrapper montou.
 * O disparador só-ícone é bold e mede 22px (bloco 68, D3). */
function desenho(name: IconName) {
  return render(<AppIcon name={name} weight="bold" size="action" />).container.querySelector('svg')?.innerHTML
}

/** Conta ativacoes no `<input type="file">`, que e onde TODO caminho de
 * ativacao do modo basico desemboca -- o `choose()` do Prime e o `onClick` do
 * proprio no. */
function espiaOSeletor(container: HTMLElement) {
  const seletor = container.querySelector('input[type="file"]')
  if (!seletor) throw new Error('o seletor de arquivo nao montou')
  const ativacoes = vi.fn()
  seletor.addEventListener('click', ativacoes)
  return ativacoes
}

describe('AppFileUpload', () => {
  it('o disparador se anuncia como BOTAO', () => {
    // D-23: o Prime entrega <span class="p-fileupload-choose" tabindex="0"> com
    // role nulo, recebendo foco na sequencia natural -- e e o controle que
    // substitui documento de peso legal de forma irreversivel.
    render(<AppFileUpload chooseLabel="Reemplazar" />)

    expect(screen.getByRole('button')).toBeTruthy()
  })

  it('o nome acessivel diz DE QUAL documento se trata', () => {
    // Tres slots repetem "Reemplazar"; so o chamador sabe de qual documento.
    render(<AppFileUpload chooseLabel="Reemplazar" accessibleName="Reemplazar currículum" />)

    expect(screen.getByRole('button', { name: 'Reemplazar currículum' })).toBeTruthy()
  })

  it('sem accessibleName o nome continua vindo do rotulo visivel', () => {
    render(<AppFileUpload chooseLabel="Reemplazar" />)

    expect(screen.getByRole('button').getAttribute('aria-label')).toBeNull()
  })

  it('com rotulo VAZIO o botao nao anuncia nem MOSTRA o default ingles do Prime', () => {
    // Tres sitios pedem o disparador so-icone com `chooseLabel=""`, e sem piso o
    // botao anunciava E renderizava "Choose" numa interface em espanhol (gate do
    // BD-16, quatro ocorrencias visiveis no dialogo do redator).
    render(<AppFileUpload chooseLabel="" />)

    const botao = screen.getByRole('button')
    const rotulo = botao.getAttribute('aria-label')
    expect(rotulo).toBeTruthy()
    expect(rotulo).not.toBe('Choose')
    expect(botao.textContent).not.toContain('Choose')
  })

  it('ESPACO ativa o disparador, como em qualquer botao', () => {
    // Q-1 do review de 2026-08-18: o `_onKeyDown` do Prime trata so
    // `Enter`/`NumpadEnter` (`fileupload.cjs.js:615-619`), entao o no se
    // anunciava como botao e ignorava metade das teclas que ativam um -- no
    // controle que substitui documento de peso legal de forma irreversivel.
    const { container } = render(<AppFileUpload chooseLabel="Reemplazar" />)
    const ativacoes = espiaOSeletor(container)

    fireEvent.keyDown(screen.getByRole('button'), { key: ' ', code: 'Space' })

    expect(ativacoes).toHaveBeenCalledTimes(1)
  })

  it('ENTER continua ativando, uma vez so', () => {
    // A outra metade do mesmo achado: o `onKeyDown` do `pt` SOMA ao handler do
    // Prime em vez de substitui-lo, porque o `mergeProps` dele compoe funcao de
    // mesmo nome (`utils.cjs.js:2694-2700`). Se um dia passar a substituir,
    // Enter cai aqui -- e nao no dedo do usuario.
    const { container } = render(<AppFileUpload chooseLabel="Reemplazar" />)
    const ativacoes = espiaOSeletor(container)

    fireEvent.keyDown(screen.getByRole('button'), { key: 'Enter', code: 'Enter' })

    expect(ativacoes).toHaveBeenCalledTimes(1)
  })

  it('desabilitado, o disparador ANUNCIA o estado e nao responde a tecla', () => {
    // `basicButtonProps` mantem `tabIndex: 0` com `disabled` e so acrescenta a
    // classe `p-disabled` (`fileupload.cjs.js:1010-1024`): sem `aria-disabled` o
    // alvo recebe foco, anuncia botao HABILITADO e e inerte. Cinco sitios passam
    // `disabled={uploading}`.
    const { container } = render(<AppFileUpload chooseLabel="Reemplazar" disabled />)
    const ativacoes = espiaOSeletor(container)
    const botao = screen.getByRole('button')

    expect(botao.getAttribute('aria-disabled')).toBe('true')

    fireEvent.keyDown(botao, { key: ' ', code: 'Space' })

    expect(ativacoes).not.toHaveBeenCalled()
  })

  it('habilitado, nao mente dizendo que esta desabilitado', () => {
    render(<AppFileUpload chooseLabel="Reemplazar" />)

    expect(screen.getByRole('button').getAttribute('aria-disabled')).toBeNull()
  })

  it('o pt do chamador sobrevive ao pin do wrapper', () => {
    // mergePt funde chave a chave: quem passa pt.basicButton.className nao perde
    // o role que o wrapper crava, e vice-versa.
    render(
      <AppFileUpload
        chooseLabel="Reemplazar"
        pt={{ basicButton: { className: 'marcador-do-chamador' } }}
      />,
    )

    const botao = screen.getByRole('button')
    expect(botao.className).toContain('marcador-do-chamador')
  })
})

describe('AppFileUpload — convenção do só-ícone', () => {
  it('sem rótulo, o disparador nasce com o ícone de enviar e a classe de texto, sem pílula', () => {
    // O default mora aqui, uma vez: AppFileSlot, AppPhotoField e o cartão da
    // turma pediam o mesmo `chooseOptions` cada um por conta própria.
    render(<AppFileUpload accessibleName="Subir currículum" />)

    const botao = screen.getByRole('button', { name: 'Subir currículum' })
    expect(botao.className).toContain('p-button-text')
    expect(botao.className).not.toContain('p-button-rounded')
    expect(botao.querySelector('svg')?.innerHTML).toBe(desenho('upload'))
  })

  /** Bloco 68, §6.3: sem cor própria — `text` + `icon-only` sem severidade é o que a
   * regra da tinta de ação do tema pinta. */
  it('o só-ícone cai na regra da tinta de ação: text, icon-only, sem severidade nem plain', () => {
    render(<AppFileUpload accessibleName="Subir currículum" />)

    const classes = screen.getByRole('button', { name: 'Subir currículum' }).className
    expect(classes).toContain('p-button-icon-only')
    expect(classes).not.toMatch(/p-button-(plain|danger|secondary|info|success|warning|help|contrast)/)
  })

  it('o chooseOptions do chamador vence o default, campo a campo', () => {
    render(<AppFileUpload accessibleName="Subir" chooseOptions={{ icon: 'file', className: 'marcador' }} />)

    const botao = screen.getByRole('button', { name: 'Subir' })
    expect(botao.className).toContain('marcador')
    expect(botao.className).not.toContain('p-button-rounded')
    expect(botao.querySelector('svg')?.innerHTML).toBe(desenho('file'))
    expect(botao.querySelector('svg')?.innerHTML).not.toBe(desenho('upload'))
  })

  /** Q-1 do review do bloco 68: o default do ícone vale nos DOIS ramos. Sem ele o Prime
   * desenhava o `PlusIcon` interno (fora do Phosphor, sem bold) no "Elegir" do ImportDialog. */
  it('com rótulo visível, o ícone de enviar entra também, mas a classe de texto não', () => {
    render(<AppFileUpload chooseLabel="Reemplazar" />)

    const botao = screen.getByRole('button')
    expect(botao.className).not.toContain('p-button-rounded')
    expect(botao.className).not.toContain('p-button-text')
    expect(botao.querySelector('svg')?.innerHTML).toBe(desenho('upload'))
  })

  it('com rótulo, o ícone do chamador vence o default', () => {
    render(<AppFileUpload chooseLabel="Reemplazar" chooseOptions={{ icon: 'file' }} />)

    expect(screen.getByRole('button').querySelector('svg')?.innerHTML).toBe(desenho('file'))
  })
})

describe('AppFileUpload — dica do disparador só-ícone', () => {
  it('sem rótulo visível, o hover mostra o nome acessível à esquerda', async () => {
    const { container } = render(<AppFileUpload chooseLabel="" accessibleName="Reemplazar currículum" />)

    fireEvent.mouseEnter(container.firstElementChild!)

    const dica = await waitFor(() => {
      const el = document.querySelector<HTMLElement>('.p-tooltip')
      expect(el).not.toBeNull()
      return el!
    })
    expect(dica.textContent).toBe('Reemplazar currículum')
    expect(dica.className).toContain('p-tooltip-left')
  })

  it('sem rótulo e sem nome, a dica é o piso traduzido, nunca "Choose"', async () => {
    const { container } = render(<AppFileUpload chooseLabel="" />)

    fireEvent.mouseEnter(container.firstElementChild!)

    const dica = await waitFor(() => {
      const el = document.querySelector<HTMLElement>('.p-tooltip')
      expect(el).not.toBeNull()
      return el!
    })
    expect(dica.textContent).toBe('common.upload')
  })

  it('com rótulo visível não há dica nem invólucro', () => {
    const { container } = render(<AppFileUpload chooseLabel="Reemplazar" />)

    fireEvent.mouseEnter(screen.getByRole('button'))

    expect(document.querySelector('.p-tooltip')).toBeNull()
    expect(container.firstElementChild!.classList.contains('p-fileupload')).toBe(true)
  })

  it('com rótulo o escolher veste o secundário; só-ícone não', () => {
    // §6.7: o enviar com nome é o `secondary`; o só-ícone segue na tinta de ação.
    const { container, rerender } = render(<AppFileUpload chooseLabel="Subir archivo" />)
    expect(container.querySelector('.p-fileupload-choose')?.className).toContain('lotus-btn-secondary')

    rerender(<AppFileUpload chooseLabel="" />)
    expect(container.querySelector('.p-fileupload-choose')?.className).not.toContain('lotus-btn-secondary')
  })

  /** UI-01 da passada da Task 9: o rótulo "Subir archivo" quebrava em duas linhas ("Subir /
   * archivo", 127x66) quando o pai apertava. O rótulo do enviar é uma palavra de ação, não
   * texto corrido: não quebra, e é o PAI que cede (descendo o botão para a linha de baixo). */
  it('o escolher com rótulo não quebra o rótulo em duas linhas', () => {
    const { container } = render(<AppFileUpload chooseLabel="Subir archivo" />)

    expect(container.querySelector('.p-fileupload-choose')?.className).toContain('whitespace-nowrap')
  })
})
