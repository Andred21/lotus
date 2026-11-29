import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { vi } from 'vitest'
import { ConfirmDialog } from './ConfirmDialog'
import { confirmSeverityStyle } from './style'
import { severityTone } from '../AppTag/tones'
import { AppIcon, type IconName } from '../AppIcon'

/** O desenho de um ícone do registro, para comparar com o que o wrapper montou. */
function desenho(name: IconName, weight: 'regular' | 'bold' = 'regular') {
  return render(<AppIcon name={name} weight={weight} />).container.querySelector('svg')?.innerHTML
}

const base = {
  visible: true,
  title: 'Confirmar',
  message: '¿Seguro?',
  onConfirm: () => {},
  onCancel: () => {},
}

/**
 * `CrudDialog` confirmava com a marca e `ConfirmDialog` com o `severity` cru do
 * Lara: dois diálogos do mesmo produto, dois botões de confirmar diferentes
 * (achado B3). Confirmar é a mesma ação nos dois; o que difere é a severidade.
 */
describe('ConfirmDialog — botão de confirmar', () => {
  it('sem severidade, confirma com a marca (igual ao CrudDialog)', () => {
    render(<ConfirmDialog {...base} confirmLabel="Aceptar" />)

    expect(screen.getByRole('button', { name: /Aceptar/ }).className)
      .toContain('lotus-btn-primary')
  })

  /** Ação destrutiva NÃO veste marca: o preenchido de severidade é o sinal, e
   * trocá-lo por marca apagaria a diferença entre confirmar e destruir. */
  it('com `severity="danger"`, mantém o preenchido de severidade', () => {
    render(<ConfirmDialog {...base} confirmLabel="Eliminar" severity="danger" />)

    const botao = screen.getByRole('button', { name: /Eliminar/ })
    expect(botao.className).toContain('p-button-danger')
    expect(botao.className).not.toContain('lotus-btn-primary')
  })

  it('com `severity="warning"`, veste o preenchido de aviso', () => {
    render(<ConfirmDialog {...base} confirmLabel="Mover" severity="warning" />)

    const botao = screen.getByRole('button', { name: /Mover/ })
    expect(botao.className).toContain('p-button-warning')
    expect(botao.className).not.toContain('lotus-btn-primary')
  })

  it('confirmDisabled desliga só o confirmar', () => {
    render(<ConfirmDialog {...base} confirmLabel="Revocar" confirmDisabled />)

    expect((screen.getByRole('button', { name: /Revocar/ }) as HTMLButtonElement).disabled).toBe(true)
    expect((document.querySelector('.p-dialog-footer .lotus-btn-secondary') as HTMLButtonElement).disabled).toBe(false)
  })

  it('cancelLabel substitui o rótulo da saída', () => {
    render(<ConfirmDialog {...base} cancelLabel="Seguir editando" />)

    const saida = document.querySelector('.p-dialog-footer .lotus-btn-secondary') as HTMLButtonElement
    expect(saida.textContent).toContain('Seguir editando')
    expect(saida.textContent).not.toContain('common.cancel')
  })

  it('confirmIcon troca o ícone do botão', () => {
    render(<ConfirmDialog {...base} confirmLabel="Revocar" confirmIcon="block" severity="danger" />)

    expect(screen.getByRole('button', { name: /Revocar/ }).querySelector('svg')?.innerHTML).toBe(desenho('block', 'bold'))
  })
})

/** Bloco 43, spec J3: a severidade se lê antes do texto — faixa no topo e
 * ícone no header —, e a confirmação não se confunde com a moldura navy de
 * formulário (J4). */
describe('ConfirmDialog — confirmação compacta', () => {
  it.each(['confirm', 'warning', 'danger'] as const)('%s marca a severidade e pinta o ícone, dentro de .p-dialog-header', (severity) => {
    render(<ConfirmDialog {...base} severity={severity} />)

    expect(document.querySelector('.p-dialog-header [data-severity]')?.getAttribute('data-severity')).toBe(severity)
    const icone = document.querySelector('.p-dialog-header [data-severity-icon] svg')
    expect(icone?.innerHTML).toBe(desenho(confirmSeverityStyle[severity].icon))
  })

  /** Com o SVG no lugar do `.pi` (CSS sem camada que vencia o Tailwind), o
   * `grid` comum já centra o glifo no círculo: o `!` saiu. */
  it('o círculo centra o glifo com `grid`, sem `!`', () => {
    render(<ConfirmDialog {...base} severity="danger" />)

    const circulo = document.querySelector('[data-severity-icon]')
    expect(circulo?.classList.contains('grid')).toBe(true)
    expect(circulo?.classList.contains('grid!')).toBe(false)
  })

  it('root com lotus-dialog e max-w-[28rem], sem maximizar', () => {
    render(<ConfirmDialog {...base} />)

    expect(document.querySelector('.p-dialog-header-maximize')).toBeNull()
    const raiz = document.querySelector('.p-dialog')
    expect(raiz?.className).toContain('lotus-dialog')
    expect(raiz?.className).toContain('max-w-[28rem]')
  })

  it.each(['confirm', 'warning', 'danger'] as const)('sem faixa: %s não crava border-top inline no root', (severity) => {
    render(<ConfirmDialog {...base} severity={severity} />)

    expect((document.querySelector('.p-dialog') as HTMLElement).style.borderTop).toBe('')
  })

  it('pending = busy: sem X, Esc inerte, Cancelar disabled, confirmar loading', () => {
    const onCancel = vi.fn()
    render(<ConfirmDialog {...base} onCancel={onCancel} confirmLabel="Eliminar" severity="danger" pending />)

    expect(document.querySelector('.p-dialog-header-close')).toBeNull()
    fireEvent.keyDown(document, { key: 'Escape' })
    fireEvent.keyDown(document.querySelector('.p-dialog')!, { key: 'Escape' })
    expect(onCancel).not.toHaveBeenCalled()
    expect((document.querySelector('.p-dialog-footer .lotus-btn-secondary') as HTMLButtonElement).disabled).toBe(true)
    expect(document.querySelector('.p-dialog-footer .p-button-loading')).not.toBeNull()
  })

  it('o mapa de estilo lê os tons medidos do AppTag', () => {
    expect(confirmSeverityStyle.confirm).toMatchObject(severityTone.success)
    expect(confirmSeverityStyle.warning).toMatchObject(severityTone.warning)
    expect(confirmSeverityStyle.danger).toMatchObject(severityTone.danger)
    for (const s of Object.values(confirmSeverityStyle)) expect(s).not.toHaveProperty('stripe')
  })
})

describe('ConfirmDialog — children', () => {
  it('mostra o conteúdo extra no corpo, junto da mensagem', () => {
    render(
      <ConfirmDialog {...base}>
        <ul role="list"><li>Detalhe extra</li></ul>
      </ConfirmDialog>,
    )

    expect(screen.getByText('¿Seguro?')).toBeTruthy()
    expect(screen.getByText('Detalhe extra')).toBeTruthy()
  })
})

/** Descrição acessível de um nó: o texto dos elementos que o `aria-describedby`
 * aponta (o que o leitor de tela anuncia depois do nome). */
function descricao(el: Element): string {
  return (el.getAttribute('aria-describedby') ?? '')
    .split(' ')
    .map((id) => document.getElementById(id)?.textContent ?? '')
    .join(' ')
    .trim()
}

describe('ConfirmDialog — motivo do confirmar desabilitado', () => {
  it('com confirmDisabled e motivo, o motivo aparece e é a descrição do botão', () => {
    render(<ConfirmDialog {...base} confirmLabel="Revocar" confirmDisabled confirmDisabledReason="Escribe el motivo" />)

    const botao = screen.getByRole('button', { name: /Revocar/ }) as HTMLButtonElement
    expect(botao.disabled).toBe(true)
    expect(screen.getByText('Escribe el motivo').className).not.toContain('sr-only')
    expect(descricao(botao)).toBe('Escribe el motivo')
  })

  it('habilitado, o motivo some e o botão não aponta para descrição', () => {
    render(<ConfirmDialog {...base} confirmLabel="Revocar" confirmDisabledReason="Escribe el motivo" />)

    const botao = screen.getByRole('button', { name: /Revocar/ })
    expect(screen.queryByText('Escribe el motivo')).toBeNull()
    expect(botao.getAttribute('aria-describedby')).toBeNull()
  })

  it('sem motivo, o botão desabilitado não aponta para descrição', () => {
    render(<ConfirmDialog {...base} confirmLabel="Revocar" confirmDisabled />)

    expect(screen.getByRole('button', { name: /Revocar/ }).getAttribute('aria-describedby')).toBeNull()
  })
})
