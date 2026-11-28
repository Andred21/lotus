import { forwardRef } from 'react'
import { useTranslation } from 'react-i18next'
import { Password } from 'primereact/password'

import type { ChangeEvent, KeyboardEvent, MouseEvent } from 'react'
import type { PasswordProps } from 'primereact/password'
import { IconField } from 'primereact/iconfield'
import { InputIcon } from 'primereact/inputicon'
import { mergePt } from '../mergePt'
import { useFieldBind, useFieldProps } from '../FormField/fieldContext'
import { primeSlotIcon, renderIcon, type IconProp } from '../AppIcon'

// O olho. Função, e não nó: o `iconProps` que o Prime entrega carrega o `role`,
// o `aria-label`, o `tabIndex` e os handlers do toggle (`togglePt` abaixo), e
// `primeSlotIcon` os espalha no `svg` que substitui o do Prime. O glifo mede 20px
// (o default do `primeSlotIcon`) e sai em bold: é clicável (spec D3, §7.5); a folga de 6px do alvo é `style` do `pt`.
const SHOW_ICON = primeSlotIcon('view', 20, undefined, 'bold')
const HIDE_ICON = primeSlotIcon('viewOff', 20, undefined, 'bold')

export interface AppPasswordProps extends PasswordProps {
  /** Ícone à esquerda: `IconName` do registro, ex.: "lock". */
  leftIcon?: IconProp
}

/**
 * Wrapper do Password do PrimeReact. `toggleMask` (olho) e `feedback={false}`
 * por padrão. Usa IconField/InputIcon (igual ao AppInputText) para o ícone da
 * esquerda. Como o Password aninha o <input> dentro de um <span.p-password>, o
 * padding automático do tema (`.p-icon-field-left > .p-inputtext`, filho direto)
 * não alcança o input — por isso o `pl-10` (2.5rem, o mesmo offset do IconField).
 * A largura do input é `w-full`, como o irmão AppInputText: `w-96` são 384px
 * absolutos que não encolhem e vazavam a viewport de 390px (C-2 do review de
 * 2026-08-12), levando o olho da senha para fora da tela. O `w-full` do
 * `inputClassName` não basta sozinho: quando há `toggleMask`, o Password
 * embrulha o <input> num IconField PRÓPRIO (`ptm('iconField')`,
 * password.cjs.js:737) que é shrink-to-fit, então o `w-full` resolvia contra um
 * pai sem largura e caía na largura intrínseca do input — 316px de teto, contra
 * os 384px do AppInputText irmão (UI-01 do review de 2026-08-13). Por isso a
 * largura é pinada também nesse nó, pelo `pt`.
 *
 * A largura é do WRAPPER nos DOIS ramos, não só no que tem ícone. Enquanto ela
 * dependia do chamador lembrar de `inputClassName`, o ramo sem ícone caía na
 * largura intrínseca do PrimeReact: 288px de input dentro de um campo de 719px,
 * com o olho ancorado 403px à direita do fim do input, e em 390px o input
 * vazando 42px além de um cartão `overflow-hidden` (UI-02 do review de
 * 2026-08-16 — o TERCEIRO achado de largura neste mesmo componente). Metade da
 * regra no wrapper e metade no chamador foi o que reproduziu o débito três
 * vezes. Mesclado, não cravado: o chamador acrescenta classe, não perde a
 * largura (idiom do `AppInputText`).
 *
 * **A D-24 pediu Espaço, e o Espaço já funciona.** O `onToggleMaskKeyDown` do
 * Prime trata `event.key === 'Enter' || event.code === 'Space'`
 * (`password.cjs.js:588-593`) e o `pt` deste wrapper não o SUBSTITUI — há
 * teste medindo as duas teclas. `onKeyDown` PRÓPRIO no lugar do handler do Prime
 * alternaria DUAS vezes e o campo voltaria ao estado inicial: defeito pior e
 * invisível. O que este wrapper tem, desde o D-33 abaixo, é `onKeyDown`
 * ENCADEADO pelo `mergeProps` — o handler do Prime roda primeiro e alterna a
 * máscara; o de baixo só corre atrás disso para devolver o foco. Não duplica a
 * lógica de alternância, então o achado da D-24 continua não sendo deste
 * componente: se o Espaço falhar no navegador, remedeie lá antes de tocar aqui.
 */
export const AppPassword = forwardRef<HTMLInputElement, AppPasswordProps>(
  ({ leftIcon, pt, ...props }, ref) => {
    const { t } = useTranslation()
    // `inputId`: o `id` do Password cai na `<span.p-password>` raiz e só `inputId`
    // alcança o input (`password.cjs.js:704` vs `:713`). Associar a label à span
    // seria o mesmo defeito da P-37 com outra roupa.
    const fieldProps = useFieldProps('inputId')
    // O `bind` é canal SEPARADO do `id`/`aria-*`: o `fieldProps` acima não muda.
    // Fora do spread e com `?? ''` SÓ no valor do bind, como no `AppInputText`
    // — solto e sem `value` do chamador, o campo precisa continuar
    // `undefined` (não-controlado, digitável).
    const bind = useFieldBind((e: ChangeEvent<HTMLInputElement>) => e.target.value)
    const value = (props.value ?? ('value' in bind ? (bind.value ?? '') : undefined)) as PasswordProps['value']
    const onChange = props.onChange ?? bind.onChange
    // Nome acessível do olho. O default do Prime é "Show/Hide Password" em
    // inglês (password.cjs.js:605,614) e chega a TODA tela com senha — o
    // wrapper é a única porta (UI-08). O locale global do Prime hoje segue o
    // idioma (`registerPrimeLocales`) e o bloco `aria` dele traz
    // `passwordShow`/`passwordHide`, mas o nome fica pinado aqui como DEFESA
    // explícita, por componente, e vem do nosso `t`. Pinado DEPOIS do `pt` do
    // chamador: nome acessível não é opcional.
    // O olho é BOTÃO, não `switch`. O Prime crava `role="switch"` com
    // `aria-checked` fixo por ícone — `'true'` no showIcon e `'false'` no
    // hideIcon (password.cjs.js:600-615) —, e isso é o inverso do estado da
    // senha: com o campo mascarado o leitor de tela anunciava "Mostrar
    // contraseña, ativado" (UI-04 do review de 2026-08-13). Um controle cujo
    // NOME muda a cada clique é botão; switch tem nome estável e estado que
    // varia. Trocar o papel preserva os dois rótulos medidos na API instalada
    // (`passwordShow`/`passwordHide`) e apaga o estado que mentia.
    //
    // O ALVO é do wrapper pela mesma régua do nome: o olho do Prime media 16x16px
    // em toda tela com senha — 4 campos só entre `/perfil` e o cadastro de staff —
    // e o mínimo de AA é 24x24 (WCAG 2.5.8, UI-04 do review de 2026-08-18). A folga
    // vai na PRÓPRIA `<svg>` porque é ela que carrega o `onClick` do Prime:
    // padding na `<span>` de fora cresceria a área sem tornar nada clicável.
    // `content-box` é o que faz o padding SOMAR — o `*` do projeto crava
    // `border-box`, e o glifo do registro tem `width/height` de 20 (atributos do
    // svg), então sem ele os 6px comeriam o glifo em vez de cercá-lo.
    // 20 + 6 + 6 = 32. Vai em `style`, e não pela utilitária
    // `box-content`: o `*` de `src/index.css` está FORA de `@layer` e as
    // utilitárias do Tailwind estão DENTRO de `@layer utilities`, então o
    // seletor universal do projeto vence a classe — medido no navegador, com a
    // classe aplicada e `box-sizing` resolvendo `border-box` mesmo assim.
    // D-33. O Prime troca `showIcon` por `hideIcon` ao alternar: o nó focado sai
    // do DOM e `document.activeElement` vira `BODY`. O ícone já é focável
    // (`tabIndex: '0'`, password.cjs.js:601,610) — o que falta é continuidade.
    // Vale para as DUAS formas de ativar: o Prime tem `onClick: toggleMask` E
    // `onKeyDown: onToggleMaskKeyDown` SEPARADOS (password.cjs.js:587-613) — o
    // segundo chama `toggleMask()` direto e nunca passa pelo primeiro. A Task 3
    // encadeou só o `onClick` e mediu com `fireEvent.click`; quem alternava por
    // Enter/Espaço no navegador real continuava caindo no `BODY` (achado do
    // BD-16 medindo o DoD do bloco em Chromium, não em jsdom).
    //
    // Os dois vão no `pt` e não em handler próprio porque o `mergeProps` do
    // Prime ENCADEIA funções (utils.cjs.js:2693-2697): o handler dele roda
    // primeiro (alterna a máscara) e este roda em seguida (só devolve o foco).
    // Handler próprio no LUGAR do do Prime alternaria a máscara duas vezes — o
    // mesmo defeito que o docblock da D-24 acima registra.
    //
    // A condição de "já tinha foco" existe SÓ no mouse, para não ROUBAR foco:
    // alternar por clique enquanto o cursor está no input não pode arrastar o
    // foco para o olho. No teclado a guarda é dispensável por construção — um
    // `keydown` só chega ao ícone se ele JÁ estiver com foco (é assim que o
    // evento chega até ele); portar a guarda do mouse para cá seria código morto
    // que também poderia, por engano, suprimir o caso legítimo.
    // `queueMicrotask` nos dois porque o nó novo só existe depois do commit do
    // React.
    const devolverFoco = (event: MouseEvent<Element>) => {
      const alvoAntigo = event.currentTarget
      const campo = alvoAntigo.closest('.p-password')
      if (document.activeElement !== alvoAntigo) return
      queueMicrotask(() => {
        const novo = campo?.querySelector('[role="button"]')
        if (novo instanceof HTMLElement || novo instanceof SVGElement) novo.focus()
      })
    }
    const devolverFocoTeclado = (event: KeyboardEvent<Element>) => {
      if (event.key !== 'Enter' && event.code !== 'Space') return
      const campo = event.currentTarget.closest('.p-password')
      queueMicrotask(() => {
        const novo = campo?.querySelector('[role="button"]')
        if (novo instanceof HTMLElement || novo instanceof SVGElement) novo.focus()
      })
    }
    const togglePt = {
      role: 'button',
      'aria-checked': undefined,
      onClick: devolverFoco,
      onKeyDown: devolverFocoTeclado,
      style: { boxSizing: 'content-box' as const, padding: '0.375rem' },
    }
    const ariaPt = {
      showIcon: { ...togglePt, 'aria-label': t('common.showPassword') },
      hideIcon: { ...togglePt, 'aria-label': t('common.hidePassword') },
      // A `<span.p-input-icon>` que o Prime posiciona centra o ícone com
      // `top: 50%; margin-top: -0.5rem` — um número que assume 1rem de altura e
      // que o glifo de 20px mais a folga acima (32px) invalida (o glifo desceria
      // 8px). `translateY(-50%)`
      // centra em qualquer altura, então a correção não volta a quebrar se o
      // alvo mudar de tamanho; o eixo X compensa os 6px que o padding empurrou
      // para dentro, e o glifo fica onde sempre esteve. Vai em `style` e não em
      // classe porque a regra do tema é (0,2,0) e uma utilitária do Tailwind é
      // (0,1,0): pela classe, a correção perderia em silêncio.
      // `root` porque o Prime repassa este nó como o `pt` INTEIRO do
      // `InputIcon` (`password.cjs.js:741`), não como as props dele — o mesmo
      // caminho do `iconField` logo abaixo.
      inputIcon: {
        root: {
          style: {
            // `flex` mata o vão de linha: `<svg>` é inline, e a `<span>` ficava
            // 4px mais alta que ele, o que jogava o glifo 2px acima do eixo do
            // campo depois que a folga acima cresceu o alvo. Com a span colada
            // na altura do alvo, `translateY(-50%)` centra o glifo, não a linha.
            display: 'flex' as const,
            marginTop: 0,
            transform: 'translate(0.375rem, -50%)',
          },
        },
      },
      // O IconField interno do Password (o que abriga o olho) é shrink-to-fit e
      // não herda o `w-full` do input — ver o docblock. Pinado como o rótulo:
      // largura de campo não é opcional.
      iconField: { root: { className: 'w-full' } },
    }
    // Fusão chave a chave, não spread raso: `{ ...pt, ...ariaPt }` cravava o
    // rótulo E apagava o resto da chave do chamador (`showIcon.className`,
    // `iconField.root.style`) em silêncio. O `pins` continua vencendo folha a
    // folha — nome acessível e largura de campo não são opcionais.
    const passwordPt = mergePt<PasswordProps['pt']>(pt, ariaPt)
    if (!leftIcon) {
      return (
        <Password
          inputRef={ref}
          toggleMask
          showIcon={SHOW_ICON}
          hideIcon={HIDE_ICON}
          feedback={false}
          {...fieldProps}
          {...props}
          value={value}
          onChange={onChange}
          className={`w-full ${props.className ?? ''}`}
          inputClassName={`w-full ${props.inputClassName ?? ''}`}
          pt={passwordPt}
        />
      )
    }
    return (
      <IconField iconPosition="left">
        <InputIcon className="z-10 flex items-center -translate-y-0.5">{renderIcon(leftIcon)}</InputIcon>
        {/* Mesclado DEPOIS do spread, igual ao ramo sem ícone. Antes dele, um
            `inputClassName` do chamador apagava `w-full pl-10` inteiro — e o
            `pl-10` é o offset que impede o texto de correr por baixo do ícone,
            não enfeite. */}
        <Password
          inputRef={ref}
          toggleMask
          showIcon={SHOW_ICON}
          hideIcon={HIDE_ICON}
          feedback={false}
          {...fieldProps}
          {...props}
          value={value}
          onChange={onChange}
          className={`w-full ${props.className ?? ''}`}
          inputClassName={`w-full pl-10 ${props.inputClassName ?? ''}`}
          pt={passwordPt}
        />
      </IconField>
    )
  },
)
AppPassword.displayName = 'AppPassword'
