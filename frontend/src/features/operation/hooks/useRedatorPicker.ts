import { useMemo, useState } from 'react'
import { redatoresApi } from '@shared/api/redatoresApi'
import type { MotivoInidoneidade, RedatorData, TurmaData } from '@shared/types/generated'
import { loadFailure, useMutationErrors } from '@shared/hooks'
import { retryFor } from '@shared/lib'
import { motivosInidoneidade } from '../lib/eligibility'
import { useDesignateRedator, useRemoveRedator } from '../api/useTurmas'

export type RedatorPickerOption = { redator: RedatorData; motivos: MotivoInidoneidade[] }

/** Redatores para designar na turma, MENOS os já designados. A idoneidade (RN-09)
 * é só aviso: todos entram na lista, cada um com seus motivos, e o inidôneo só é
 * designado depois da confirmação. O front calcula os motivos para avisar; quem
 * audita a designação é o backend. */
export function useRedatorPicker(turma: TurmaData) {
  const redatores = redatoresApi.useList()
  const designate = useDesignateRedator()
  const remove = useRemoveRedator()
  // Dois erros, dois lugares: o de designar mora no diálogo que o provocou, o de
  // remover na tela, perto do Remover (spec D14, §6.5). Um `error` único fazia o
  // 422 de um aparecer onde só o outro era visível.
  const { message: designateError } = useMutationErrors([designate.error])
  const { message: removeError } = useMutationErrors([remove.error])
  const [pendingConfirmation, setPendingConfirmation] = useState<RedatorPickerOption | null>(null)

  const assignedIds = useMemo(() => new Set(turma.redatores.map((r) => r.id)), [turma.redatores])

  const all: RedatorPickerOption[] = useMemo(() => {
    if (turma.course_id == null) return []
    return (redatores.data ?? [])
      .filter((r) => r.id != null)
      .map((redator) => ({ redator, motivos: motivosInidoneidade(redator, turma.course_id!) }))
  }, [redatores.data, turma.course_id])

  const options = useMemo(() => all.filter((o) => !assignedIds.has(o.redator.id!)), [all, assignedIds])

  /** Os diálogos só fecham no `onSuccess` (D14): fechar antes soltaria o
   * observer da mutação e o 422 chegaria sem ninguém para exibi-lo. */
  const doDesignate = (redatorId: number, onDesignated: () => void) =>
    designate.mutate(
      { turmaId: turma.id!, redatorId },
      {
        onSuccess: () => {
          setPendingConfirmation(null)
          onDesignated()
        },
      },
    )

  return {
    options,
    /** `null` = lista não carregada ou redator fora dela: sem motivos conhecidos,
     * a tela não afirma "Idóneo" por omissão. */
    motivosDe: (redatorId: number): MotivoInidoneidade[] | null =>
      all.find((o) => o.redator.id === redatorId)?.motivos ?? null,
    pendingConfirmation,
    /** Idôneo designa direto; inidôneo só abre a confirmação. `onDesignated` roda
     * no sucesso da designação, nunca antes. */
    pick: (redatorId: number, onDesignated: () => void): void => {
      const option = options.find((o) => o.redator.id === redatorId)
      if (option && option.motivos.length > 0) {
        // O erro pertence ao pedido que falhou: a confirmação de OUTRO redator abre limpa.
        designate.reset()
        setPendingConfirmation(option)
        return
      }
      doDesignate(redatorId, onDesignated)
    },
    /** A confirmação só some no sucesso: no erro ela segue aberta, com o erro dentro. */
    confirmPick: (onDesignated: () => void) => {
      if (pendingConfirmation) doDesignate(pendingConfirmation.redator.id!, onDesignated)
    },
    cancelPick: () => {
      designate.reset()
      setPendingConfirmation(null)
    },
    /** Descarta o erro da designação (ao fechar o picker): reabrir não mostra o 422 velho. */
    resetDesignate: () => designate.reset(),
    loadingList: redatores.isLoading,
    /** Falha do GET de redatores, distinta de `designateError`/`removeError` (erros de mutação). Sem ela
     * `options` vinha `[]` tanto em lista vazia quanto em GET quebrado, e o
     * diálogo afirmava "nenhum redator disponível" sobre uma falha de rede — o
     * mesmo defeito que a spec D16 matou nas listagens. */
    loadError: loadFailure(redatores),
    reloadList: retryFor(redatores.error, (): Promise<unknown> => redatores.refetch()),
    remove: (redatorId: number) => remove.mutate({ turmaId: turma.id!, redatorId }),
    /** Designação em voo: é o `busy` do picker e da confirmação. */
    designating: designate.isPending,
    pending: designate.isPending || remove.isPending,
    designateError,
    removeError,
  }
}
