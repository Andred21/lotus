import { describe, expect, it } from 'vitest'

/**
 * Formulários de identidade com telefone dentro de diálogo (bloco 69, UI-07).
 * `grid sm:grid-cols-N` sem coluna base deixa a coluna implícita `auto`: o
 * min-content do `PhoneInput` (396 px) ou de um cartão de curso vira a largura
 * dela e o corpo do diálogo ganha rolagem horizontal a 390 px (medido:
 * scrollWidth 420 > clientWidth 371). `grid-cols-1` é `minmax(0, 1fr)` e deixa
 * a coluna encolher. O jsdom não mede layout, então o que se guarda aqui é o
 * contrato da classe (lido como texto do fonte); a medida real está no
 * `passada-visual.md`.
 */
const FONTES = import.meta.glob<string>(
  [
    '../../features/identity/components/Redator/RedatorIdentityFields.tsx',
    '../../features/identity/components/Redator/RedatorCourseSelector.tsx',
    '../../features/identity/components/Student/StudentIdentifyFields.tsx',
    '../../features/identity/components/Admin/StaffIdentifyFields.tsx',
    '../../features/operation/components/Enrollment/EnrollStudentForm.tsx',
  ],
  { query: '?raw', import: 'default', eager: true },
)

describe.each(Object.entries(FONTES))('%s', (_arquivo, fonte) => {
  it('todo grid responsivo tem a coluna base que encolhe', () => {
    const grids = fonte.match(/className="[^"]*\bgrid\b[^"]*sm:grid-cols-\d[^"]*"/g) ?? []

    expect(grids.length).toBeGreaterThan(0)
    for (const g of grids) expect(g, g).toMatch(/[\s"]grid-cols-1[\s"]/)
  })
})
