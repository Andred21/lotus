import { describe, expect, it } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import { FormField, FormErrorSummary, FormErrorBanner, FormWarningBanner, NestedField } from './FormField'
import { useFieldProps } from './fieldContext'

describe('FormField em modo leitura', () => {
  it('mostra o valor como texto e NÃO monta o controle', () => {
    render(
      <FormField label="RUT" readOnly value="76.123.456-7">
        <input data-testid="controle" defaultValue="76.123.456-7" />
      </FormField>,
    )

    expect(screen.getByText('76.123.456-7')).toBeTruthy()
    // O ponto do item: em leitura não existe input para truncar o valor.
    expect(screen.queryByTestId('controle')).toBeNull()
  })

  it('em leitura SEM filho nenhum mostra o valor', () => {
    // O sítio que nasce só-leitura (snapshot de certificado, carga horária
    // derivada) não tem controle a montar em modo algum. Antes ele escrevia
    // `<AppInputText disabled readOnly>`, que é o próprio débito do §4 — o
    // input corta o valor. `children` opcional é o que permite matá-lo
    // (review do BD-3, Q-1).
    render(<FormField label="Código" readOnly value="LOT-2026-1001" />)

    expect(screen.getByText('LOT-2026-1001')).toBeTruthy()
  })

  it('mostra travessão quando o valor é vazio', () => {
    render(<FormField label="Giro" readOnly value="">{null}</FormField>)

    // Campo em branco é ambíguo entre "sem valor" e "não carregou".
    expect(screen.getByText('—')).toBeTruthy()
  })

  it('em edição monta o controle e ignora `value`', () => {
    render(
      <FormField label="RUT" value="ignorado">
        <input data-testid="controle" defaultValue="76.123.456-7" />
      </FormField>,
    )

    expect(screen.getByTestId('controle')).toBeTruthy()
    expect(screen.queryByText('ignorado')).toBeNull()
  })

  it('mostra o erro do backend nos dois modos', () => {
    const { rerender } = render(
      <FormField label="RUT" error="RUT inválido" readOnly value="x">{null}</FormField>,
    )
    expect(screen.getByText('RUT inválido')).toBeTruthy()

    rerender(
      <FormField label="RUT" error="RUT inválido"><input /></FormField>,
    )
    expect(screen.getByText('RUT inválido')).toBeTruthy()
  })
})

describe('FormField: hierarquia label × valor', () => {
  it('a label sai em 14px peso 500 na tinta de corpo', () => {
    const { container } = render(<FormField label="RUT"><input /></FormField>)

    const label = container.querySelector('label') as HTMLLabelElement
    expect(label.className).toContain('text-sm')
    expect(label.className).toContain('font-medium')
    const style = label.getAttribute('style') ?? ''
    expect(style).toContain('var(--text-color)')
    expect(style).not.toContain('--text-color-secondary')
  })

  it('o valor de leitura sai em 14px regular na tinta de corpo', () => {
    render(<FormField label="RUT" readOnly value="76.123.456-7" />)

    const valor = screen.getByText('76.123.456-7')
    expect(valor.className).toContain('text-sm')
    expect(valor.className).not.toContain('font-medium')
    expect(valor.getAttribute('style')).toContain('var(--text-color)')
  })

  it('em leitura a label segue sem htmlFor e com erro o nome acessível do controle não muda', () => {
    const { container, rerender } = render(<FormField label="RUT" readOnly value="x" />)
    expect(container.querySelector('label')?.hasAttribute('for')).toBe(false)

    rerender(
      <FormField label="RUT" error="RUT inválido">
        <ControleDeTeste />
      </FormField>,
    )
    expect(screen.getByLabelText('RUT')).toBe(screen.getByTestId('controle'))
  })
})

describe('NestedField em modo leitura', () => {
  it('mostra o valor como texto e NÃO monta o controle', () => {
    render(
      <NestedField readOnly value="Módulo 1">
        <input data-testid="controle" defaultValue="Módulo 1" />
      </NestedField>,
    )

    expect(screen.getByText('Módulo 1')).toBeTruthy()
    expect(screen.queryByTestId('controle')).toBeNull()
  })
})

describe('NestedField com erro', () => {
  function Entrada() {
    return <input aria-label="Módulo" {...useFieldProps('id')} />
  }

  it('marca o controle aria-invalid e o liga à mensagem por aria-describedby', () => {
    render(
      <NestedField error="Nombre requerido"><Entrada /></NestedField>,
    )

    const controle = screen.getByLabelText('Módulo')
    expect(controle.getAttribute('aria-invalid')).toBe('true')
    const mensagem = screen.getByText('Nombre requerido')
    expect(controle.getAttribute('aria-describedby')).toBe(mensagem.id)
    expect(mensagem.id).not.toBe('')
  })

  it('sem erro o controle não é marcado', () => {
    render(<NestedField><Entrada /></NestedField>)

    expect(screen.getByLabelText('Módulo').hasAttribute('aria-invalid')).toBe(false)
  })
})

describe('FormErrorSummary', () => {
  it('é um alert focável por programa', () => {
    render(<FormErrorSummary errors={{ phone: ['Teléfono inválido'] }} mapped={[]} />)

    const resumo = screen.getByRole('alert')
    expect(resumo.getAttribute('tabindex')).toBe('-1')
    expect(resumo.textContent).toContain('Teléfono inválido')
  })

  it('o alert envolve a lista: a semântica de lista fica', () => {
    render(<FormErrorSummary errors={{ phone: ['A'], city: ['B'] }} mapped={[]} />)

    const lista = within(screen.getByRole('alert')).getByRole('list')
    expect(within(lista).getAllByRole('listitem').map((i) => i.textContent)).toEqual(['A', 'B'])
  })

  it('mostra a chave que NAO esta em mapped', () => {
    // É o item (c) do BD-4: `phone` não tem `error=` em campo nenhum, então
    // sem o resumo um 422 nele não aparece em lugar algum da tela.
    render(<FormErrorSummary errors={{ phone: ['El teléfono es inválido.'] }} mapped={['name', 'rut']} />)

    expect(screen.getByText('El teléfono es inválido.')).toBeTruthy()
  })

  it('NAO repete a chave que ja aparece no proprio campo', () => {
    render(<FormErrorSummary errors={{ rut: ['RUT inválido.'] }} mapped={['name', 'rut']} />)

    expect(screen.queryByText('RUT inválido.')).toBeNull()
  })

  it('corta a chave que casa excludePrefixes', () => {
    render(
      <FormErrorSummary
        errors={{ 'modules.0.name': ['Requerido.'], phone: ['Inválido.'] }}
        mapped={['name']}
        excludePrefixes={['modules.']}
      />,
    )

    expect(screen.queryByText('Requerido.')).toBeNull()
    expect(screen.getByText('Inválido.')).toBeTruthy()
  })
})

/** Consumidor mínimo do contexto. Existe para testar o CONTRATO sem depender de
 * nenhum wrapper de Prime — os wrappers reais são medidos na task seguinte. */
function ControleDeTeste() {
  const props = useFieldProps('id')
  return <input {...props} data-testid="controle" />
}

describe('FormField associa o rótulo ao controle (P-37)', () => {
  it('o nome acessível do controle é SÓ o rótulo', () => {
    // Hoje o <label> envolve o texto E o controle, então o nome acessível soma
    // os dois — e com erro presente soma a mensagem junto. É a P-37.
    render(
      <FormField label="RUT">
        <ControleDeTeste />
      </FormField>,
    )

    expect(screen.getByLabelText('RUT')).toBe(screen.getByTestId('controle'))
  })

  it('erro publica aria-invalid e aria-describedby apontando para a mensagem', () => {
    render(
      <FormField label="RUT" error="RUT inválido">
        <ControleDeTeste />
      </FormField>,
    )

    const controle = screen.getByTestId('controle')
    expect(controle.getAttribute('aria-invalid')).toBe('true')

    const descrito = controle.getAttribute('aria-describedby')
    expect(descrito).toBeTruthy()
    expect(document.getElementById(descrito as string)?.textContent).toBe('RUT inválido')
  })

  it('sem erro NAO pendura aria-invalid nem aria-describedby', () => {
    render(
      <FormField label="RUT">
        <ControleDeTeste />
      </FormField>,
    )

    const controle = screen.getByTestId('controle')
    expect(controle.getAttribute('aria-invalid')).toBeNull()
    expect(controle.getAttribute('aria-describedby')).toBeNull()
  })

  it('em leitura o rotulo NAO aponta para controle nenhum', () => {
    // `htmlFor` pendurado num id que não existe é label morta.
    const { container } = render(<FormField label="RUT" readOnly value="76.123.456-7" />)

    expect(container.querySelector('label')?.getAttribute('for')).toBeNull()
  })

  it('dois campos na mesma tela nao colidem de id', () => {
    render(
      <>
        <FormField label="Nombre"><ControleDeTeste /></FormField>
        <FormField label="Teléfono"><ControleDeTeste /></FormField>
      </>,
    )

    const [a, b] = screen.getAllByTestId('controle')
    expect(a.id).toBeTruthy()
    expect(a.id).not.toBe(b.id)
  })

  it('fora de um FormField o hook nao pendura nada', () => {
    // O wrapper usado solto — login, filtro de tabela — continua exatamente como
    // era. Nenhum dos 55 call sites com controle precisa mudar por causa disto.
    render(<ControleDeTeste />)

    const controle = screen.getByTestId('controle')
    expect(controle.id).toBe('')
    expect(controle.getAttribute('aria-invalid')).toBeNull()
  })
})

describe('FormField: obrigatório e ajuda', () => {
  it('required põe asterisco e aria-required', () => {
    render(
      <FormField label="RUT" required>
        <ControleDeTeste />
      </FormField>,
    )

    // O nome acessível segue sendo só o rótulo: o asterisco é decoração e quem
    // anuncia a obrigatoriedade é o `aria-required`.
    const controle = screen.getByLabelText('RUT')
    expect(controle.getAttribute('aria-required')).toBe('true')
    const asterisco = screen.getByText('*')
    expect(asterisco.getAttribute('aria-hidden')).toBe('true')
  })

  it('sem required não há asterisco nem aria-required', () => {
    render(
      <FormField label="RUT">
        <ControleDeTeste />
      </FormField>,
    )

    expect(screen.queryByText('*')).toBeNull()
    expect(screen.getByLabelText('RUT').getAttribute('aria-required')).toBeNull()
  })

  it('hint liga por aria-describedby, junto com o erro', () => {
    render(
      <FormField label="RUT" hint="Sin puntos ni guion" error="RUT inválido">
        <ControleDeTeste />
      </FormField>,
    )

    const ids = (screen.getByLabelText('RUT').getAttribute('aria-describedby') as string).split(' ')
    const textos = ids.map((id) => document.getElementById(id)?.textContent)
    expect(textos).toEqual(['Sin puntos ni guion', 'RUT inválido'])
  })

  it('hint sozinho liga por aria-describedby e sem aria-invalid', () => {
    render(
      <FormField label="RUT" hint="Sin puntos ni guion">
        <ControleDeTeste />
      </FormField>,
    )

    const controle = screen.getByLabelText('RUT')
    const id = controle.getAttribute('aria-describedby') as string
    expect(document.getElementById(id)?.textContent).toBe('Sin puntos ni guion')
    expect(controle.getAttribute('aria-invalid')).toBeNull()
  })

  it('em leitura não mostra asterisco nem ajuda', () => {
    render(<FormField label="RUT" required hint="Sin puntos" readOnly value="1-9" />)

    expect(screen.queryByText('*')).toBeNull()
    expect(screen.queryByText('Sin puntos')).toBeNull()
  })
})

describe('FormWarningBanner', () => {
  it('role status, caixa de aviso, nada sem message', () => {
    const { container, rerender } = render(<FormWarningBanner message="Sin firma" />)

    const aviso = screen.getByRole('status')
    expect(aviso.textContent).toBe('Sin firma')
    expect(aviso.className).toContain('rounded-control')
    expect(aviso.getAttribute('style')).toContain('--tone-warning-ink')
    expect(aviso.getAttribute('style')).toContain('--yellow-500')

    rerender(<FormWarningBanner message={null} />)
    expect(container.innerHTML).toBe('')
    rerender(<FormWarningBanner />)
    expect(container.innerHTML).toBe('')
  })
})

describe('FormErrorBanner', () => {
  it('role alert, caixa de erro, nada sem message; inline é texto sem caixa', () => {
    const { container, rerender } = render(<FormErrorBanner message="Turma concluída" />)

    const erro = screen.getByRole('alert')
    expect(erro.textContent).toBe('Turma concluída')
    expect(erro.className).toContain('rounded-control')
    expect(erro.getAttribute('style')).toContain('--tone-danger-ink')

    rerender(<FormErrorBanner message="Sin sesión" variant="inline" />)
    expect(screen.getByRole('alert').className).not.toContain('rounded-control')

    rerender(<FormErrorBanner message={null} />)
    expect(container.innerHTML).toBe('')
  })
})
