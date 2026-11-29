import { describe, expect, it } from 'vitest'

/*
 * Um ícone, um significado (bloco 68, spec §6.6). Para cada nome do registro que
 * já colidiu, a lista fecha ONDE ele pode aparecer: um sítio novo com `file`
 * para "orçamento" ou `userAdd` para "novo cliente" derruba o teste, e quem
 * mexe decide se amplia o significado ou escolhe outro nome. O que o nome quer
 * dizer está no comentário de `shared/ui/AppIcon/icons.ts`.
 */
const fontes = import.meta.glob<string>('/src/**/*.{ts,tsx}', {
  query: '?raw',
  import: 'default',
  eager: true,
})

/** `icon="x"`, `icon: 'x'`, `<AppIcon name="x">` e a forma de ternário `icon={a ? 'x' : 'y'}`. */
const USO = /(?:\bicon\w*\s*[=:]\s*(?:\{([^}\n]*)\}|(['"][a-zA-Z]+['"]))|<AppIcon\s+name=(['"][a-zA-Z]+['"]))/g
const NOME = /['"]([a-zA-Z]+)['"]/g

function usos(): Map<string, Set<string>> {
  const porNome = new Map<string, Set<string>>()
  for (const [caminho, texto] of Object.entries(fontes)) {
    if (/\.test\.tsx?$|AppIcon\/icons\.ts$|generated\.ts$/.test(caminho)) continue
    const arquivo = caminho.split('/').pop()!
    for (const [, chaves, aspas, componente] of texto.matchAll(USO)) {
      for (const [, nome] of (chaves ?? aspas ?? componente).matchAll(NOME)) {
        porNome.set(nome, (porNome.get(nome) ?? new Set()).add(arquivo))
      }
    }
  }
  return porNome
}

const SIGNIFICADO: Record<string, string[]> = {
  // arquivo genérico, sem formato nem papel
  file: ['AppFileRow.tsx'],
  // orçamento/cotação; criar um deles
  document: ['BudgetsTable.tsx', 'CommercialPage.tsx', 'PendingQuotesPanel.tsx'],
  documentAdd: ['BudgetDetailPage.tsx', 'CommercialPage.tsx'],
  // aluno, redator e usuário interno
  student: ['EmissionStudentsTable.tsx', 'EnrollmentTable.tsx', 'PeoplePage.tsx', 'StudentsTable.tsx', 'TurmaDetailPage.tsx'],
  redator: ['PeoplePage.tsx', 'RedatorDesignation.tsx', 'RedatorLoadPanel.tsx', 'RedatoresTable.tsx', 'TurmaDetailPage.tsx'],
  users: ['AdministracionPage.tsx', 'UsersTable.tsx'],
  user: ['UserMenu.tsx'],
  // turma e módulo Comercial; data; módulo Pessoas
  turma: ['CompliancePanel.tsx', 'TurmasTable.tsx', 'navigation.ts'],
  briefcase: ['navigation.ts'],
  calendar: ['AgendaPanel.tsx', 'Timestamp.tsx'],
  people: ['navigation.ts'],
  // criar PESSOA (redator, aluno, usuário, contato, matrícula); tirar pessoa da turma
  userAdd: ['AdministracionPage.tsx', 'ContactFields.tsx', 'EnrollStudentForm.tsx', 'EnrollmentSection.tsx', 'RedatoresTab.tsx', 'StudentsTab.tsx'],
  userRemove: ['EnrollmentRowActions.tsx', 'RedatorDesignation.tsx'],
  // registrar resultado de prova
  exam: ['EnrollmentRowActions.tsx'],
  // fechar, limpar ou descartar o que ainda não é dado salvo
  close: ['AppFileSlot.tsx', 'AppPhotoField.tsx', 'ClientBudgetsSection.tsx', 'ImportTriageTable.tsx', 'SearchableTableFrame.tsx'],
  // papéis e permissões; ajustes; engrenagem do módulo Administração
  roles: ['AdministracionPage.tsx', 'RolesTable.tsx'],
  sliders: ['AdministracionPage.tsx', 'PendingQuotesPanel.tsx', 'TurmaDetailPage.tsx'],
  settings: ['navigation.ts'],
  // arquivar, e a lista de arquivados quando vazia (o default de `AppEmptyState` é só reserva)
  archive: [
    'AppEmptyState.tsx', 'ArchiveRowActions.tsx', 'ArchiveSwitch.tsx', 'ArchivedEnrollmentsList.tsx', 'BudgetDetailPage.tsx', 'BudgetsTable.tsx',
    'ClientsTable.tsx', 'CoursesTable.tsx', 'RedatoresTable.tsx', 'TurmasTable.tsx', 'UsersTable.tsx',
  ],
  // fatura e comprobante, cada um com o seu
  money: ['budgetDocumentType.ts'],
  receipt: ['budgetDocumentType.ts'],
  // sem sítio: o estado vazio de alertas usa checkCircle
  shield: [],
}

describe('um ícone, um significado', () => {
  const achados = usos()

  for (const [nome, arquivos] of Object.entries(SIGNIFICADO)) {
    it(`${nome} só aparece onde significa o que o registro diz`, () => {
      expect([...(achados.get(nome) ?? [])].sort()).toEqual([...arquivos].sort())
    })
  }
})
