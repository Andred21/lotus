import { useTranslation } from 'react-i18next'
import {
  AppDialog,
  AppInputText,
  PhoneInput,
  RutInput,
  FormField,
  FormErrorBanner,
  FormErrorSummary,
  type AppDialogActions,
} from '@shared/ui'
import { useEnrollStudentFlow } from '../../hooks/useEnrollStudentFlow'
import { MoveConfirmDialog } from './MoveConfirmDialog'
import { TETOS_IMPRESSOS } from '@shared/config/tetosImpressos'

type Props = {
  turmaId: number
  turmaClientName: string | null
  visible: boolean
  onHide: () => void
}

/** Matrícula de aluno na turma, em dois passos: o RUT primeiro (o backend diz
 * se o aluno existe e de qual cliente é) e os dados depois. Grade de duas
 * colunas a partir de `sm` — RUT │ Nome, E-mail │ Teléfono — e botões no
 * rodapé por props, que muda com o passo (blocos 43 e 69). */
export function EnrollStudentForm({ turmaId, turmaClientName, visible, onHide }: Props) {
  const { t } = useTranslation()
  const f = useEnrollStudentFlow(turmaId, turmaClientName, onHide)

  const close = () => {
    f.reset()
    onHide()
  }

  const err = (key: string) => f.fieldErrors?.[key]?.[0]

  const actions: AppDialogActions = {
    exit: { label: t('operation.enrollment.form.cancel'), onClick: close },
    primary:
      f.step === 'rut'
        ? {
            label: t('operation.enrollment.form.verify'),
            icon: 'search',
            disabled: !f.rut,
            onClick: f.runPreview,
          }
        : {
            label: t('operation.enrollment.form.submit'),
            icon: 'userAdd',
            disabled: !f.details.name,
            onClick: f.submit,
          },
  }

  return (
    <AppDialog
      size="sm"
      visible={visible}
      header={t('operation.enrollment.form.title')}
      onHide={close}
      actions={actions}
      busy={f.previewing || f.submitting}
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* O `mb-4` do banner era folga do pé do corpo; no topo o `gap-4` da grade basta. */}
        <div className="empty:hidden sm:col-span-2 [&>p]:mb-0">
          <FormErrorBanner message={f.message} />
        </div>

        <div className="empty:hidden sm:col-span-2">
          <FormErrorSummary errors={f.fieldErrors} mapped={['rut', 'name', 'email', 'phone']} />
        </div>

        <div className={f.step === 'rut' ? 'sm:col-span-2' : undefined}>
          <FormField label={t('operation.enrollment.form.rutLabel')} required error={err('rut')}>
            <RutInput
              className="w-full"
              value={f.rut}
              onChange={f.setRut}
              disabled={f.step === 'details'}
            />
          </FormField>
        </div>

        {f.step === 'details' && (
          <>
            <FormField label={t('operation.enrollment.form.nameLabel')} required error={err('name')}>
              <AppInputText
                className="w-full"
                value={f.details.name}
                maxLength={TETOS_IMPRESSOS.nomeAluno}
                onChange={(e) => f.setField('name', e.target.value)}
              />
            </FormField>
            <FormField label={t('operation.enrollment.form.emailLabel')} error={err('email')}>
              <AppInputText className="w-full" value={f.details.email} onChange={(e) => f.setField('email', e.target.value)} />
            </FormField>
            <FormField label={t('operation.enrollment.form.phoneLabel')} error={err('phone')}>
              <PhoneInput value={f.details.phone} onChange={(phone) => f.setField('phone', phone ?? '')} />
            </FormField>
            {f.isNewStudent && (
              <p className="text-sm sm:col-span-2" style={{ color: 'var(--text-color-secondary)' }}>
                {t('operation.enrollment.form.emailHintNew')}
              </p>
            )}
          </>
        )}
      </div>

      <MoveConfirmDialog
        visible={f.moveOpen}
        studentName={f.preview?.name ?? ''}
        previousClient={f.preview?.previous_client ?? null}
        currentClient={f.turmaClientName}
        onConfirm={f.confirmMove}
        onCancel={f.cancelMove}
      />
    </AppDialog>
  )
}
