import { useTranslation } from 'react-i18next'
import { AppCard, FormWarningBanner } from '@shared/ui'
import type { EmissionPanelTurmaData } from '@shared/types/generated'

/** Avisos de assinatura faltante da emissão (D6 do bloco 40). São AVISOS, não
 * bloqueios: o certificado sai com o espaço em branco sobre o traço, para
 * assinar à mão, e nenhum botão de emissão se desabilita por causa deles. */

/** A assinatura da gerente é da configuração, não da turma: o aviso vale para o
 * painel inteiro e por isso mora acima do seletor de turma. */
export function EmissionWarnings({ managerSignatureMissing }: { managerSignatureMissing: boolean }) {
  const { t } = useTranslation()

  if (!managerSignatureMissing) return null

  return (
    <AppCard tone="warning" className="px-4 py-3 text-sm">
      <p role="status">{t('certificate.warnings.managerSignatureMissing')}</p>
    </AppCard>
  )
}

/** O relator escolhido sem `FIRMA` vigente (`has_firma`, pela regra da D19 que o
 * servidor já aplicou), no `FormWarningBanner` dos diálogos (bloco 69). Dois
 * usos (emissão individual e em lote), por isso segue componente e não vira só
 * a mensagem. O banner leva o próprio `role="status"`; a região viva que ficava
 * sempre montada aqui saiu — ela aninharia dois `status` — e o aviso passa a
 * entrar e sair do DOM como o dos demais diálogos. */
export function RedatorFirmaWarning({
  turma,
  redatorId,
}: {
  turma: EmissionPanelTurmaData
  redatorId: number | null
}) {
  const { t } = useTranslation()
  const redator = turma.redatores.find((r) => r.redator_id === redatorId)

  if (!redator || redator.has_firma) return null

  return <FormWarningBanner message={t('certificate.warnings.redatorWithoutFirma', { name: redator.name })} />
}
