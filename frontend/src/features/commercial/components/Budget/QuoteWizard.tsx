import { useId } from 'react'
import { useTranslation } from 'react-i18next'
import { AppDialog, DiscardChangesDialog, FormErrorSummary, FormErrorBanner, useFormField } from '@shared/ui'
import type { QuoteData } from '@shared/types/generated'
import { useQuoteForm } from '../../hooks/useQuoteForm'
import { useQuoteCourseSearch } from '../../hooks/useQuoteCourseSearch'
import { CourseStep } from './CourseStep'
import { DataStep } from './DataStep'

export function QuoteWizard({
  visible, budgetId, quote, onlyUf, onHide,
}: {
  visible: boolean
  budgetId: number
  quote: QuoteData | null
  /** Cotação aprovada com turma: só o `value_uf` muda (spec D2/D8). O curso fica
   * fora de alcance — o wizard já abre no passo 2 e o Voltar não é oferecido —,
   * então o envio leva o `course_id` gravado. */
  onlyUf: boolean
  onHide: () => void
}) {
  const { t } = useTranslation()
  const f = useQuoteForm(budgetId, quote, onHide)
  const { form, set, setValueUf, step, next, back, canAdvance, submit, pending, fieldErrors, generalError, guard } = f
  const campo = useFormField(f)
  const courses = useQuoteCourseSearch()
  const reasonId = useId()
  // Cancelar, X e Esc descartam o rascunho; salvar fecha pelo `onHide` direto.
  const sair = () => guard.confirmDiscard(onHide)

  return (
    <>
      <AppDialog
        size="lg"
        header={
          <div className="flex items-center justify-between gap-4">
            <span>{quote ? t('quote.titleWithCode', { code: quote.code ?? '—' }) : t('quote.new')}</span>
            <span className="text-xs font-normal" style={{ color: 'var(--text-color-secondary)' }}>{t('quote.step', { current: step, total: 2 })}</span>
          </div>
        }
        visible={visible}
        onHide={sair}
        busy={pending}
        actions={
          step === 1
            ? {
                // O porquê do Siguiente apagado, em texto e ligado ao botão.
                hint: canAdvance ? undefined : <span id={reasonId}>{t('quote.nextNeedsCourse')}</span>,
                exit: { onClick: sair },
                primary: {
                  label: t('quote.next'),
                  icon: 'arrowRight',
                  disabled: !canAdvance,
                  describedBy: canAdvance ? undefined : reasonId,
                  onClick: next,
                },
              }
            : {
                extra: onlyUf ? undefined : { label: t('quote.back'), icon: 'arrowLeft', onClick: back },
                exit: { onClick: sair },
                primary: {
                  label: quote ? t('common.save') : t('quote.create'),
                  icon: 'check',
                  onClick: submit,
                },
              }
        }
      >
        <FormErrorBanner message={generalError} />
        <FormErrorSummary
          errors={fieldErrors}
          // `course_id` fica de fora: o campo do curso só existe no passo 1, mas o
          // 422 (curso removido entre a escolha e o submit) chega com o wizard no
          // passo 2. Como o resumo mostra o que não tem input na tela, é ele quem
          // o diz, em qualquer passo.
          mapped={['student_count', 'value_uf', 'purchase_order', 'planned_start_date', 'planned_end_date']}
        />

        {step === 1 && !onlyUf ? (
          <CourseStep
            courses={courses}
            selectedId={form.course_id}
            onSelect={(id) => set('course_id', id)}
          />
        ) : (
          <DataStep Field={campo.Field} form={form} onChange={set} onValueUf={setValueUf} onlyUf={onlyUf} />
        )}
      </AppDialog>
      <DiscardChangesDialog {...guard.dialogProps} />
    </>
  )
}
