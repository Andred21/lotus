import { useTranslation } from 'react-i18next'
import { AppButton } from '../AppButton'

/** Estrutural de propósito: `shared/ui` NÃO importa `shared/hooks`, em nenhuma
 * direção. O mesmo motivo do `SearchableTableState`. */
type Mode = 'active' | 'archived'

/**
 * Alterna a FONTE DE DADOS da tabela entre ativos e arquivados.
 *
 * Não é filtro, e por isso não entra pelo `filterSlot`: filtro corta as linhas
 * que a moldura já tem, isto troca de onde elas vêm. Confundir os dois quebraria
 * o `clear()` composto (spec D11).
 */
export function ArchiveSwitch({ value, onChange }: { value: Mode; onChange: (mode: Mode) => void }) {
  const { t } = useTranslation()

  // `max-w-full flex-wrap`: com o ícone os dois botões somam 262px e a 390 o pai dá 229. Sem
  // isto o grupo não encolhe nem quebra e, num pai `justify-end`, vaza para a ESQUERDA.
  return (
    <div className="inline-flex max-w-full flex-wrap gap-1" role="group" aria-label={t('archive.groupLabel')}>
      {/* Selecionado é o secundário, com o ícone em fill; o outro é o terciário
        * (`text`), com o ícone em bold. Sem papel o lado corrente caía no
        * `.p-button` preenchido do Lara e disputava com a CTA da mesma barra
        * (f1 UI-01, run de 2026-08-28). O celeste é da CTA, e a tinta do
        * terciário (`--text-color`) vem do tema. */}
      <AppButton
        label={t('archive.active')}
        icon="checkCircle"
        iconWeight={value === 'active' ? 'fill' : 'bold'}
        aria-pressed={value === 'active'}
        size="small"
        variant={value === 'active' ? 'secondary' : undefined}
        text={value !== 'active'}
        onClick={() => value !== 'active' && onChange('active')}
      />
      <AppButton
        label={t('archive.archived')}
        icon="archive"
        iconWeight={value === 'archived' ? 'fill' : 'bold'}
        aria-pressed={value === 'archived'}
        size="small"
        variant={value === 'archived' ? 'secondary' : undefined}
        text={value !== 'archived'}
        onClick={() => value !== 'archived' && onChange('archived')}
      />
    </div>
  )
}
