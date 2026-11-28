import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { createRef } from 'react'
import { AppIcon } from '../AppIcon'
import { AppMenu, type AppMenuRef } from './AppMenu'

function desenho(weight: 'regular' | 'bold') {
  return render(<AppIcon name="check" weight={weight} />).container.querySelector('svg')?.innerHTML
}

describe('AppMenu', () => {
  /** Review Focus 4: o item apagado também é bold — o peso é do papel (ação), não do estado. */
  it('ícone de item sai bold, inclusive em item disabled', () => {
    const ref = createRef<AppMenuRef>()
    render(
      <>
        <button type="button" onClick={(e) => ref.current?.toggle(e)}>abrir</button>
        <AppMenu
          ref={ref}
          model={[
            { label: 'Ativo', icon: 'check' },
            { label: 'Apagado', icon: 'check', disabled: true },
          ]}
        />
      </>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'abrir' }))

    const itens = document.querySelectorAll('.p-menuitem')
    expect(itens).toHaveLength(2)
    for (const item of itens) expect(item.querySelector('svg')?.innerHTML).toBe(desenho('bold'))
    expect(desenho('bold')).not.toBe(desenho('regular'))
  })
})
