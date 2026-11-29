import type { DialogProps } from 'primereact/dialog'
import { mergePt } from '../mergePt'
import { DialogFooter, type AppDialogActions } from './DialogFooter'
import { DialogFrame } from './DialogFrame'
import { appDialogPt, type AppDialogSize } from './style'

export type { AppDialogSize } from './style'
export type { AppDialogActions, DialogAction } from './DialogFooter'

/** Tamanho obrigatório: um diálogo que esquecesse de dizer o seu voltaria aos
 * 70vw de antes, e uma confirmação de duas linhas abriria do tamanho de um
 * formulário (bloco 43). */
export type AppDialogProps = Omit<DialogProps, 'maximizable' | 'footer' | 'content'> & {
  size: AppDialogSize
  /** O rodapé por props (spec §6.1). `footer` não existe no tipo: o rodapé à
   * mão deixou de compilar no bloco 69, e a saída do diálogo não depende de
   * cada tela lembrar de desenhá-la. `content` (o modo headless do Prime, que
   * descarta header e footer) também não existe no tipo, pelo mesmo motivo. */
  actions?: AppDialogActions
  /** Requisição em voo: fecha pelo header e pelo Esc travam, saída e extra
   * apagam e o primário carrega. É a única forma de "carregando" do rodapé. */
  busy?: boolean
}

/** Moldura dos diálogos de formulário e visualização (bloco 43): três tamanhos,
 * maximizar só no `lg` e header e footer navy — a superfície fixa do sidebar e
 * do navbar, pintada em `brand-theme.css` pela classe `lotus-dialog` que o
 * `appDialogPt` crava no root. Usado pelo `CrudDialog`. Foco de volta e nomes
 * acessíveis moram no `DialogFrame`, que a `ConfirmDialog` também usa.
 *
 * `maximizable` vem DEPOIS do spread e não está no tipo: quem decide é o
 * tamanho, e religá-lo num `sm` passaria por cima da proporção que ele promete.
 * `footer` também não está no tipo, e o `DialogFrame` não é importável de fora
 * (catraca no ESLint): o rodapé é sempre o `DialogFooter`. */
export function AppDialog({ size, pt, actions, busy, ...props }: AppDialogProps) {
  return (
    <DialogFrame
      {...props}
      // Todo diálogo tem rodapé: a saída é obrigatória (spec §6.1).
      footer={<DialogFooter actions={actions} busy={busy} onHide={props.onHide} />}
      // Só toca nos dois com `busy`: um `undefined` explícito passaria por cima
      // do default do Prime e sumiria com o X.
      {...(busy ? { closable: false, closeOnEscape: false } : {})}
      pt={mergePt<DialogProps['pt']>(appDialogPt(size), pt)}
      maximizable={size === 'lg'}
    />
  )
}
