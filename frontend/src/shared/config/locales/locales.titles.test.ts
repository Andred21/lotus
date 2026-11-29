import { describe, expect, it } from 'vitest'
import en from './en.json'
import esCL from './es-CL.json'
import ptBR from './pt-BR.json'

/** Gramática dos títulos de diálogo (bloco 69, spec §6.6): confirmação é pergunta com
 * verbo no infinitivo, e editar/ver um registro leva o código dele, não "Editar X". */
const locales = { 'es-CL': esCL, 'pt-BR': ptBR, en } as const

const valor = (tree: unknown, caminho: string): unknown =>
  caminho.split('.').reduce<unknown>((no, parte) => (no as Record<string, unknown> | undefined)?.[parte], tree)

/** Toda confirmação, as de §6.6 e as que já eram pergunta antes do bloco. */
const CONFIRMACOES = [
  'certificate.confirmTitle',
  'certificate.revokeTitle',
  'certificate.reissueConfirmTitle',
  'certificate.exportZipTitle',
  'certificate.exportPlanillaTitle',
  'operation.conclusion.confirmTitle',
  'operation.enrollment.move.title',
  'operation.enrollment.removeTitle',
  'operation.redator.confirmIneligibleTitle',
  'quote.confirmApproveTitle',
  'quote.confirmRejectTitle',
  'quote.confirmDeleteTitle',
  'common.discardTitle',
  'archive.confirmArchiveTitle',
  'common.deleteFileTitle',
  'operation.documents.removeTitle',
  'certificateSettings.removeTitle',
  'certificate.batchConfirmTitle',
]

describe.each(Object.entries(locales))('títulos de diálogo — %s', (_nome, locale) => {
  it.each(CONFIRMACOES)('%s existe e é pergunta', (chave) => {
    const titulo = valor(locale, chave)

    expect(typeof titulo, `${chave} ausente`).toBe('string')
    expect((titulo as string).trim().endsWith('?'), `${chave}: "${titulo}"`).toBe(true)
  })

  it('o título de editar cotização leva o código, e "Editar cotización" deixa de existir', () => {
    expect(valor(locale, 'quote.titleWithCode')).toContain('{{code}}')
    expect(valor(locale, 'quote.edit')).toBeUndefined()
  })

  it('revogar nomeia o certificado pelo código', () => {
    expect(valor(locale, 'certificate.revokeTitle')).toContain('{{code}}')
  })

  it('concluir nomeia a turma', () => {
    expect(valor(locale, 'operation.conclusion.confirmTitle')).toContain('{{name}}')
  })

  it('ação com formulário e visualizador não viram pergunta', () => {
    for (const chave of ['certificate.reissue', 'certificate.dialogTitle', 'operation.redator.pickerTitle']) {
      const titulo = valor(locale, chave) as string
      expect(titulo.endsWith('?'), `${chave}: "${titulo}"`).toBe(false)
    }
  })
})

describe('títulos de diálogo — vocabulário', () => {
  it('en: o picker designa "instructor", não "redator"', () => {
    expect(en.operation.redator.pickerTitle).toBe('Assign instructor')
  })

  it('a frase que era título do mover aluno desceu para o corpo', () => {
    expect(esCL.operation.enrollment.move.body).toContain('pertenece a otro cliente')
    expect(ptBR.operation.enrollment.move.body).toContain('pertence a outro cliente')
    expect(en.operation.enrollment.move.body).toContain('belongs to another client')
  })
})
