import { useTranslation } from 'react-i18next'
import { useLocation, useNavigate } from 'react-router-dom'
import { backState } from '@shared/hooks'
import { AppButton, AppCard, AppCardHeader, AppErrorState, AppIcon, RecordCode } from '@shared/ui'
import type { PendingQuoteData } from '@shared/types/generated'
import { loadErrorHint, screenDetail } from '@shared/lib'

export function PendingQuotesPanel({
  items, error, onRetry,
}: {
  items: PendingQuoteData[]
  error?: { detail?: string | null } | null
  /** Repassa o refetch da página: é a promise que mantém o Reintentar do
   * AppErrorState em `loading` (Q-14). Tipar `() => void` aqui compilaria e
   * faria a camada do meio mentir sobre o contrato. */
  onRetry?: () => void | Promise<unknown>
}) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()

  // O erro vem antes do vazio: sem essa guarda, um GET falho caía no `null` de
  // lista vazia e a fila de cotizações pendentes simplesmente sumia da tela —
  // o operador leria "não há nada para configurar" sobre uma falha de rede.
  if (error)
    return (
      <AppCard tone="info">
        <AppErrorState
          title={t('common.loadError')}
          detail={screenDetail(error) ?? t(loadErrorHint(error))}
          retryLabel={onRetry ? t('common.retry') : undefined}
          onRetry={onRetry}
        />
      </AppCard>
    )

  if (items.length === 0) return null

  return (
    <AppCard tone="info">
      <AppCardHeader title={t('operation.pending.title')} count={items.length} />
      <ul role="list">
        {items.map((q) => (
          <li
            key={q.quote_id}
            className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3 last:border-b-0"
            style={{ borderColor: 'var(--surface-border)' }}
          >
            <span className="text-sm" style={{ color: 'var(--text-color)' }}>
              <AppIcon name="document" className="mr-2 -my-0.5 align-middle text-(--text-color-secondary)" />
              {(q.quote_code ?? q.budget_code) && (
                <><RecordCode className="whitespace-nowrap">{q.quote_code ?? q.budget_code}</RecordCode> · </>
              )}
              <strong>{q.client_name}</strong> · {q.course_name} ·{' '}
              <span style={{ color: 'var(--text-color-secondary)' }}>
                {t('operation.pending.students', { count: q.student_count })}
              </span>
            </span>
            <AppButton
              variant="primary"
              label={t('operation.pending.configure')}
              icon="sliders"
              onClick={() => navigate(`/operacion/turmas/nueva/${q.quote_id}`, { state: backState(location) })}
            />
          </li>
        ))}
      </ul>
    </AppCard>
  )
}
