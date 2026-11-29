import { describe, expect, it } from 'vitest'
import { NAV_MODULES } from './navigation'

describe('menu lateral', () => {
  it('Comercial briefcase, Operação turma, Pessoas people', () => {
    const icone = (key: string) => NAV_MODULES.find((m) => m.key === key)?.icon

    expect(icone('comercial')).toBe('briefcase')
    expect(icone('operacion')).toBe('turma')
    expect(icone('personas')).toBe('people')
  })

  it('Painel, Cursos, Certificados e Administração ficam', () => {
    const icone = (key: string) => NAV_MODULES.find((m) => m.key === key)?.icon

    expect(icone('dashboard')).toBe('dashboard')
    expect(icone('cursos')).toBe('book')
    expect(icone('certificados')).toBe('certificate')
    expect(icone('administracion')).toBe('settings')
  })
})
