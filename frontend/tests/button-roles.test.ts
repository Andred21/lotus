import { describe, expect, it } from 'vitest'
import { readFileSync, readdirSync } from 'node:fs'
import { resolve } from 'node:path'

/**
 * Bloco 68, §6.1: os papéis de botão (primário, secundário, terciário) moram em
 * variáveis do `brand-theme.css`, por tema, e o escopo navy as redefine em três
 * superfícies. Esta guarda LÊ a folha e mede o contraste do que está escrito:
 * um degrau novo só passa se o rótulo continuar legível em repouso, hover e
 * active. Mesma régua do `brand-ink.test.ts`: o teste mede a razão, não confere
 * um hex escolhido.
 */
const root = resolve(__dirname, '..')
const fonte = (caminho: string) => readFileSync(resolve(root, caminho), 'utf8')

const camada = fonte('src/shared/styles/brand-theme.css').replace(/\/\*[\s\S]*?\*\//g, '')
const temaClaro = fonte('src/shared/styles/themes/lara-light-lotus.css')
const temaEscuro = fonte('src/shared/styles/themes/lara-dark-lotus.css')

type Bloco = { seletor: string; corpo: string }

const blocos: Bloco[] = [...camada.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({
  seletor: m[1].replace(/\s+/g, ' ').trim(),
  corpo: m[2],
}))

/** O valor que o bloco de seletor EXATO `seletor` dá à variável `nome`. */
const valor = (seletor: string, nome: string) => {
  const bloco = blocos.find((b) => b.seletor === seletor)
  return bloco?.corpo.match(new RegExp(`${nome}:\\s*([^;]+);`))?.[1].trim() ?? ''
}

const ESCOPO_NAVY = '.lotus-dialog .p-dialog-header, .lotus-dialog .p-dialog-footer, .lotus-navy'
const CLARO = 'html:not(.dark)'
const ESCURO = ':root'

type Rgba = [number, number, number, number]

const cor = (texto: string): Rgba => {
  const t = texto.trim().toLowerCase()
  const hex = t.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/)
  if (hex) {
    const h = hex[1].length === 3 ? hex[1].replace(/./g, '$&$&') : hex[1]
    return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)).concat(1) as Rgba
  }
  const rgba = t.match(/^rgba?\(([^)]+)\)$/)
  if (rgba) {
    const [r, g, b, a = '1'] = rgba[1].split(/[,/\s]+/).filter(Boolean)
    return [Number(r), Number(g), Number(b), Number(a)]
  }
  throw new Error(`cor não reconhecida: ${texto}`)
}

/** `frente` composta sobre `fundo` opaco. */
const compor = (frente: Rgba, fundo: Rgba): Rgba => {
  const a = frente[3]
  return [0, 1, 2].map((i) => frente[i] * a + fundo[i] * (1 - a)).concat(1) as Rgba
}

const luminancia = ([r, g, b]: Rgba) => {
  const canal = (v: number) => {
    const s = v / 255
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * canal(r) + 0.7152 * canal(g) + 0.0722 * canal(b)
}

const contraste = (a: Rgba, b: Rgba) => {
  const [claro, escuro] = [luminancia(a), luminancia(b)].sort((x, y) => y - x)
  return (claro + 0.05) / (escuro + 0.05)
}

/** As duas paradas de um `linear-gradient(180deg, A, B)`. */
const paradas = (gradiente: string): string[] => {
  const dentro = gradiente.match(/^linear-gradient\(180deg,\s*(.+)\)$/)?.[1] ?? ''
  return dentro.split(/,\s*(?![^(]*\))/).map((p) => p.trim())
}

/** DECLARAR a variável (`--btn-x: ...`), não LER (`var(--btn-x)`) — as regras dos papéis leem. */
const DECLARA_PAPEL = /^\s*--btn-(secondary|tertiary)-[\w-]+:/m
const DECLARA_VARIAVEL = /^\s*--btn-[\w-]+:/m

const ESTADOS = ['', '-hover', '-active'] as const

const tema = (css: string, nome: string) =>
  css.match(new RegExp(`${nome}:\\s*([^;]+);`))?.[1].trim() ?? ''

describe('primário: branco sobre o gradiente (§6.1)', () => {
  it.each(ESTADOS)('branco sobre cada parada%s ≥ 4,5', (estado) => {
    const ps = paradas(valor(ESCURO, `--btn-primary-bg${estado}`))

    expect(ps).toHaveLength(2)
    expect(valor(ESCURO, '--btn-primary-ink')).toBe('#ffffff')
    for (const p of ps) expect(contraste(cor('#ffffff'), cor(p))).toBeGreaterThanOrEqual(4.5)
  })

  it('os valores de repouso, hover e active são os do contrato', () => {
    expect(paradas(valor(ESCURO, '--btn-primary-bg'))).toEqual(['#1b78a6', '#155d82'])
    expect(paradas(valor(ESCURO, '--btn-primary-bg-hover'))).toEqual(['#1d7db0', '#186b94'])
    expect(paradas(valor(ESCURO, '--btn-primary-bg-active'))).toEqual(['#155d82', '#124f6e'])
  })

  it('o traço muda por tema: claro escuro-translúcido, escuro branco-translúcido', () => {
    expect(valor(ESCURO, '--btn-primary-border')).toBe('rgba(255, 255, 255, 0.1)')
    expect(valor(CLARO, '--btn-primary-border')).toBe('rgba(15, 43, 61, 0.35)')
  })

  it('a pior ponta é a do hover (4,55:1 sobre #1d7db0)', () => {
    expect(contraste(cor('#ffffff'), cor('#1d7db0'))).toBeGreaterThanOrEqual(4.5)
  })
})

describe('secundário (§6.1)', () => {
  it.each(ESTADOS)('claro: #1e293b sobre as paradas%s ≥ 4,5', (estado) => {
    const ps = paradas(valor(CLARO, `--btn-secondary-bg${estado}`))

    expect(ps).toHaveLength(2)
    expect(valor(CLARO, '--btn-secondary-ink')).toBe('#1e293b')
    for (const p of ps) expect(contraste(cor('#1e293b'), cor(p))).toBeGreaterThanOrEqual(4.5)
  })

  it.each(ESTADOS)('escuro: rgba(255,255,255,.92) composto sobre as paradas%s ≥ 4,5', (estado) => {
    const ps = paradas(valor(ESCURO, `--btn-secondary-bg${estado}`))
    const tinta = cor(valor(ESCURO, '--btn-secondary-ink'))

    expect(ps).toHaveLength(2)
    expect(tinta).toEqual([255, 255, 255, 0.92])
    for (const p of ps) {
      const fundo = cor(p)
      expect(contraste(compor(tinta, fundo), fundo)).toBeGreaterThanOrEqual(4.5)
    }
  })

  it('os valores de repouso do claro e do escuro são os do contrato', () => {
    expect(paradas(valor(CLARO, '--btn-secondary-bg'))).toEqual(['#ffffff', '#eef2f6'])
    expect(valor(CLARO, '--btn-secondary-border')).toBe('#b8c4d2')
    expect(paradas(valor(ESCURO, '--btn-secondary-bg'))).toEqual(['#334155', '#273548'])
    expect(valor(ESCURO, '--btn-secondary-border')).toBe('rgba(255, 255, 255, 0.14)')
  })
})

describe('escopo navy (§6.1)', () => {
  const NAVY = cor('#0f2b3d')

  it('o navy vem de --brand-navy e o escopo existe com as três superfícies', () => {
    expect(valor(ESCURO, '--brand-navy')).toBe('#0f2b3d')
    expect(blocos.some((b) => b.seletor === ESCOPO_NAVY)).toBe(true)
  })

  it.each([...ESTADOS])('branco sobre o secundário translúcido composto no navy%s ≥ 4,5', (estado) => {
    const ps = paradas(valor(ESCOPO_NAVY, `--btn-secondary-bg${estado}`))

    expect(ps).toHaveLength(2)
    expect(valor(ESCOPO_NAVY, '--navy-ink')).toBe('#ffffff')
    expect(valor(ESCOPO_NAVY, '--btn-secondary-ink')).toBe('var(--navy-ink)')
    for (const p of ps) {
      expect(contraste(cor('#ffffff'), compor(cor(p), NAVY))).toBeGreaterThanOrEqual(4.5)
    }
  })

  it('os valores do contrato: repouso .10→.04, hover .16→.08, traço .18, terciário branco', () => {
    expect(paradas(valor(ESCOPO_NAVY, '--btn-secondary-bg'))).toEqual([
      'rgba(255, 255, 255, 0.1)',
      'rgba(255, 255, 255, 0.04)',
    ])
    expect(paradas(valor(ESCOPO_NAVY, '--btn-secondary-bg-hover'))).toEqual([
      'rgba(255, 255, 255, 0.16)',
      'rgba(255, 255, 255, 0.08)',
    ])
    expect(valor(ESCOPO_NAVY, '--btn-secondary-border')).toBe('rgba(255, 255, 255, 0.18)')
    expect(valor(ESCOPO_NAVY, '--btn-tertiary-ink')).toBe('var(--navy-ink)')
    expect(valor(ESCOPO_NAVY, '--btn-tertiary-bg-hover')).toBe('rgba(255, 255, 255, 0.1)')
  })

  it('o terciário branco, com o hover composto, passa 4,5 sobre o navy', () => {
    const hover = compor(cor(valor(ESCOPO_NAVY, '--btn-tertiary-bg-hover')), NAVY)
    expect(contraste(cor('#ffffff'), NAVY)).toBeGreaterThanOrEqual(4.5)
    expect(contraste(cor('#ffffff'), hover)).toBeGreaterThanOrEqual(4.5)
  })

  /** Review Focus 2: redefinir na raiz do diálogo ou no corpo pintaria de navy os
   * botões do formulário, que moram sobre a superfície do tema. */
  it('só redefine as variáveis em header, footer e lotus-navy, nunca na raiz do diálogo nem no corpo', () => {
    const permitidos = ESCOPO_NAVY.split(', ')
    const dosPapeis = blocos.filter(
      (b) => DECLARA_PAPEL.test(b.corpo) && b.seletor !== ESCURO && b.seletor !== CLARO,
    )

    expect(dosPapeis.length).toBeGreaterThan(0)
    for (const b of dosPapeis) {
      for (const parte of b.seletor.split(', ')) expect(permitidos).toContain(parte)
    }
    const declaram = blocos.filter((b) => DECLARA_VARIAVEL.test(b.corpo)).map((b) => b.seletor)
    expect(declaram.join(' | ')).not.toMatch(/\.lotus-dialog(?! \.p-dialog-(header|footer))/)
    expect(declaram.join(' | ')).not.toContain('.p-dialog-content')
  })

  it('o primário não é redefinido no escopo: é o mesmo de fora', () => {
    expect(blocos.find((b) => b.seletor === ESCOPO_NAVY)?.corpo).not.toContain('--btn-primary')
  })
})

describe('terciário (§6.1)', () => {
  it.each([
    ['claro', temaClaro, '#f1f5f9'],
    ['escuro', temaEscuro, '#0b1220'],
  ])('--text-color sobre --surface-hover ≥ 4,5 no %s, sobre o card e sobre o fundo', (_nome, css, ground) => {
    const texto = cor(tema(css, '--text-color'))
    const hover = cor(tema(css, '--surface-hover'))

    for (const base of [cor(tema(css, '--surface-card')), cor(ground)]) {
      const fundo = compor(hover, base)
      expect(contraste(compor(texto, fundo), fundo)).toBeGreaterThanOrEqual(4.5)
    }
  })

  it('o fora do escopo lê --text-color e --surface-hover, e o perigo fica de fora', () => {
    expect(valor(ESCURO, '--btn-tertiary-ink')).toBe('var(--text-color)')
    expect(valor(ESCURO, '--btn-tertiary-bg-hover')).toBe('var(--surface-hover)')

    const regra = blocos.find((b) => /:not\(\s*\.p-button-danger/.test(b.seletor) && b.seletor.includes('.p-button-text'))
    expect(regra?.seletor).toContain('.p-button-danger')
    expect(regra?.corpo).toContain('var(--btn-tertiary-ink)')
  })
})

/**
 * A folha de marca é SEM layer e as utilities do Tailwind ficam em `@layer utilities`:
 * a regra do terciário vence qualquer `text-[...]` sem `!` num botão `text` (o jsdom
 * não resolve a cascata, então a guarda é por leitura). Quem quer tinta própria usa
 * as variáveis do terciário, que o elemento pode sobrescrever.
 */
describe('terciário: tinta sobrescrevível por elemento', () => {
  const regraDaCor = (estado: 'repouso' | 'hover') =>
    blocos.find(
      (b) =>
        /:not\(\s*\.p-button-danger/.test(b.seletor) &&
        (estado === 'hover' ? b.seletor.includes(':hover') : !b.seletor.includes(':hover') && !b.seletor.includes(':active')),
    )

  it('o repouso lê --btn-tertiary-ink e o hover lê --btn-tertiary-ink-hover com queda para a do repouso', () => {
    expect(regraDaCor('repouso')?.corpo).toMatch(/color:\s*var\(--btn-tertiary-ink\)/)
    expect(regraDaCor('hover')?.corpo).toMatch(
      /color:\s*var\(--btn-tertiary-ink-hover,\s*var\(--btn-tertiary-ink\)\)/,
    )
  })

  it('a variável de hover não é declarada na raiz: um default lá congelaria a do repouso', () => {
    expect(blocos.some((b) => /^\s*--btn-tertiary-ink-hover:/m.test(b.corpo))).toBe(false)
  })

  const arquivos = (dir: string): string[] =>
    readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
      e.isDirectory() ? arquivos(resolve(dir, e.name)) : /\.tsx$/.test(e.name) && !/\.test\./.test(e.name) ? [resolve(dir, e.name)] : [],
    )

  it('nenhum AppButton `text` pinta a cor por utility sem `!` — ela perde para a regra do papel', () => {
    const culpados: string[] = []
    for (const arq of arquivos(resolve(root, 'src'))) {
      const src = readFileSync(arq, 'utf8')
      for (const m of src.matchAll(/<AppButton\b([\s\S]*?)\/?>(?=\s*[<{\n]|$)/g)) {
        const el = m[1]
        if (!/(^|\s)text(\s|$)/.test(el)) continue
        const cn = el.match(/className=(?:"([^"]*)"|\{([^}]*)\})/)
        const classes = (cn?.[1] ?? cn?.[2] ?? '').split(/\s+/)
        // `text-left` etc. são alinhamento/tamanho, não cor: só `text-[...]` e `text-(...)`.
        const cor = classes.filter((c) => /^(?:[a-z-]+:)*text-[[(]/.test(c) && !c.endsWith('!') && !/text-\[(?:length|size)/.test(c))
        if (cor.length) culpados.push(`${arq.replace(root + '/', '')}: ${cor.join(' ')}`)
      }
    }
    expect(culpados).toEqual([])
  })
})

/**
 * Tinta de ação (§6.3): o só-ícone sem severidade, fora do escopo navy, lê `--action-ink`.
 * Duas variáveis por tema (escuro `rgba(255,255,255,.92)`, claro `#186b94`); a regra é UMA,
 * pelo `.p-button-icon-only` que o `AppButton` já emite — nenhum botão leva cor própria.
 */
describe('tinta de ação (§6.3)', () => {
  const SEVERIDADES = ['danger', 'warning', 'success', 'info', 'help', 'secondary', 'contrast']
  const regras = blocos.filter(
    (b) => b.seletor.includes('.p-button-icon-only') && /color:\s*var\(--action-ink\)/.test(b.corpo),
  )

  it('os valores do contrato: escuro quase branco, claro --brand-ink', () => {
    expect(valor(ESCURO, '--action-ink')).toBe('rgba(255, 255, 255, 0.92)')
    expect(valor(CLARO, '--action-ink')).toBe('#186b94')
  })

  it.each([
    ['claro', CLARO, temaClaro, '#f1f5f9'],
    ['escuro', ESCURO, temaEscuro, '#0b1220'],
  ])('--action-ink ≥ 3:1 sobre --surface-card e --surface-hover no %s (também sobre o fundo)', (_n, seletor, css, ground) => {
    const tinta = cor(valor(seletor, '--action-ink'))
    const hover = cor(tema(css, '--surface-hover'))

    for (const base of [cor(tema(css, '--surface-card')), cor(ground)]) {
      const card = compor(hover, base)
      expect(contraste(compor(tinta, base), base)).toBeGreaterThanOrEqual(3)
      expect(contraste(compor(tinta, card), card)).toBeGreaterThanOrEqual(3)
    }
  })

  it('a regra da tinta exclui severidade e o escopo navy', () => {
    expect(regras.length).toBeGreaterThanOrEqual(2) // repouso e hover/active
    for (const r of regras) {
      expect(r.seletor).toContain('.p-button-text')
      for (const sev of SEVERIDADES) expect(r.seletor).toContain(`.p-button-${sev}`)
      for (const escopo of ESCOPO_NAVY.split(', ')) expect(r.seletor).toContain(`${escopo} *`)
    }
    expect(regras.some((r) => r.seletor.includes(':hover'))).toBe(true)
  })

  it('a regra do só-ícone vem DEPOIS da do terciário (e a vence por especificidade)', () => {
    const terciario = blocos.find(
      (b) => /:not\(\s*\.p-button-danger/.test(b.seletor) && !b.seletor.includes(':hover') && b.corpo.includes('--btn-tertiary-ink'),
    )
    expect(terciario).toBeDefined()
    const repouso = regras.find((r) => !r.seletor.includes(':hover'))
    expect(repouso).toBeDefined()
    expect(blocos.indexOf(repouso!)).toBeGreaterThan(blocos.indexOf(terciario!))
  })
})

/**
 * Cor do tipo de arquivo (§6.7): quatro matizes por tema, medidos contra o chip tingido
 * (claro 10%, escuro 16% sobre o card) e contra as paradas do secundário, onde o botão com
 * rótulo e ícone de formato os pousa (Review Focus 5). Piso 3:1, o do ícone.
 */
describe('cor do tipo de arquivo (§6.7)', () => {
  const TIPOS = ['pdf', 'sheet', 'doc', 'image'] as const
  const mistura = (seletor: string) => Number.parseFloat(valor(seletor, '--file-chip-mix')) / 100
  const sobre = (frente: Rgba, fundo: Rgba) => contraste(compor(frente, fundo), fundo)

  it('os valores do contrato, por tema', () => {
    expect(TIPOS.map((t) => valor(CLARO, `--file-${t}`))).toEqual(['#dc2626', '#15803d', '#2563eb', '#7c3aed'])
    expect(TIPOS.map((t) => valor(ESCURO, `--file-${t}`))).toEqual(['#f87171', '#4ade80', '#60a5fa', '#a78bfa'])
    expect(valor(CLARO, '--file-chip-mix')).toBe('10%')
    expect(valor(ESCURO, '--file-chip-mix')).toBe('16%')
  })

  it('a imagem não é azul: o matiz próprio fica fora do azul do Word', () => {
    for (const seletor of [CLARO, ESCURO]) expect(valor(seletor, '--file-image')).not.toBe(valor(seletor, '--file-doc'))
  })

  it.each([
    ['claro', CLARO, temaClaro],
    ['escuro', ESCURO, temaEscuro],
  ])('matiz de tipo ≥ 3:1 sobre o chip, nos dois temas (%s)', (_n, seletor, css) => {
    const card = cor(tema(css, '--surface-card'))
    const m = mistura(seletor)

    for (const t of TIPOS) {
      const hue = cor(valor(seletor, `--file-${t}`))
      const chip = [0, 1, 2].map((i) => hue[i] * m + card[i] * (1 - m)).concat(1) as Rgba
      expect(contraste(hue, chip), `${t} sobre o chip ${_n}`).toBeGreaterThanOrEqual(3)
    }
  })

  it.each([
    ['claro', CLARO],
    ['escuro', ESCURO],
  ])('matiz de tipo ≥ 3:1 sobre as paradas do secundário, nos dois temas (%s)', (_n, seletor) => {
    for (const estado of ESTADOS) {
      const ps = paradas(valor(seletor, `--btn-secondary-bg${estado}`))
      expect(ps).toHaveLength(2)
      for (const p of ps) {
        for (const t of TIPOS) {
          expect(
            contraste(cor(valor(seletor, `--file-${t}`)), cor(p)),
            `${t} sobre ${p} (${_n}${estado})`,
          ).toBeGreaterThanOrEqual(3)
        }
      }
    }
  })

  /** O navy é o mesmo nos dois temas: o escopo redeclara os matizes escuros, senão o
   * vermelho do claro (#dc2626) mediria ~2:1 sobre o navy de um cabeçalho de diálogo. */
  it('no escopo navy o matiz é o do escuro e passa ≥ 3:1 sobre o secundário composto', () => {
    const NAVY = cor('#0f2b3d')
    for (const t of TIPOS) expect(valor(ESCOPO_NAVY, `--file-${t}`)).toBe(valor(ESCURO, `--file-${t}`))
    for (const estado of ESTADOS) {
      for (const p of paradas(valor(ESCOPO_NAVY, `--btn-secondary-bg${estado}`))) {
        const fundo = compor(cor(p), NAVY)
        for (const t of TIPOS) {
          expect(sobre(cor(valor(ESCOPO_NAVY, `--file-${t}`)), fundo), `${t} navy${estado}`).toBeGreaterThanOrEqual(3)
        }
      }
    }
  })
})

describe('foco (Review Focus 3)', () => {
  it('o foco lê --focus-stroke e nenhuma regra de botão o troca por cor literal', () => {
    const global = blocos.find((b) => b.seletor === ':root :focus-visible')
    expect(global?.corpo).toMatch(/outline:\s*2px solid var\(--focus-stroke\)/)

    const dosPapeis = blocos.filter((b) => /\.lotus-btn-(primary|secondary)/.test(b.seletor))
    expect(dosPapeis.length).toBeGreaterThan(0)
    for (const b of dosPapeis) expect(b.corpo).not.toMatch(/outline/)
  })

  it('o escopo navy mantém o foco celeste', () => {
    expect(valor(ESCOPO_NAVY, '--focus-stroke')).toBe('var(--brand)')
  })
})

describe('regras à mão do diálogo', () => {
  it('as de text/link/outlined em .lotus-dialog não existem mais', () => {
    const resto = blocos
      .filter((b) => b.seletor.includes('.lotus-dialog') && b.seletor.includes('.p-button'))
      .filter((b) => /p-button-(text|link|outlined)/.test(b.seletor))
      // O `link` no escopo navy segue branco pelo mecanismo do terciário (variável), não
      // por cor literal da tinta do shell.
      .filter((b) => /--shell-ink|border-color|rgb\(255 255 255/.test(b.corpo))

    expect(resto).toEqual([])
  })
})

/**
 * Geometria do só-ícone (§6.1, §7.4): o botão é QUADRADO. O Prime fixa só a largura
 * (`3rem`) e deixa a altura vir do padding vertical (`.75rem` + a linha do ícone), o que
 * media 48x46 e deixava o seletor de idioma, de altura própria, 4px mais baixo que o tema
 * ao lado. Largura e altura saem da MESMA variável, e quem fica ao lado do só-ícone no
 * topo (idioma) lê a mesma variável, em vez de repetir o número.
 */
describe('geometria do só-ícone (§6.1, §7.4)', () => {
  const regra = blocos.find((b) => b.seletor.startsWith('.p-button.p-button-icon-only:not('))

  it('declara largura e altura pela mesma variável e zera o padding', () => {
    expect(regra).toBeDefined()
    expect(regra!.corpo).toMatch(/width:\s*var\(--btn-icon-size\)/)
    expect(regra!.corpo).toMatch(/height:\s*var\(--btn-icon-size\)/)
    expect(regra!.corpo).toMatch(/padding:\s*0\s*;/)
  })

  it('exclui sm e lg (escala do tema) e o gatilho do calendário, que segue a altura do input', () => {
    expect(regra).toBeDefined()
    expect(regra!.seletor).toContain('.p-button-sm')
    expect(regra!.seletor).toContain('.p-button-lg')
    expect(regra!.seletor).toContain('.p-datepicker-trigger')
  })

  it('a variável é declarada na raiz', () => {
    expect(valor(ESCURO, '--btn-icon-size')).toMatch(/^\d+(\.\d+)?rem$/)
  })
})
