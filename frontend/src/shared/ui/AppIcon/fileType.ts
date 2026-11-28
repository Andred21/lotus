import type { IconName } from './icons'

/**
 * Matiz por tipo de arquivo (bloco 68, §6.7): a FONTE ÚNICA, lida pelo chip do
 * `AppFileRow` e pelo ícone de formato de um `AppButton` com rótulo. O valor é a
 * variável do tema (`--file-*` no `brand-theme.css`), que muda entre claro e escuro;
 * nenhum sítio escreve cor própria para "isto é um PDF". `fileZip` e `file` ficam de
 * fora de propósito: o ZIP não tem cor de tipo e segue o rótulo.
 */
export const FILE_TYPE_HUE: Partial<Record<IconName, string>> = {
  filePdf: 'var(--file-pdf)',
  fileSheet: 'var(--file-sheet)',
  fileDoc: 'var(--file-doc)',
  image: 'var(--file-image)',
}
