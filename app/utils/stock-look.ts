import type { StockItem } from './types'
import { hasArt } from './stock-art'

// 제품의 모양과 색. 직접 고르지 않았으면 이름에 들어 있는 말로 짐작한다.
interface Shape { key: string, label: string, words: string[] }
const s = (key: string, label: string, ...words: string[]): Shape => ({ key, label, words })
// 첫 번째가 기본 모양이다. 화장품은 분류로, 나머지는 종류로 찾는다.
const SHAPES: Record<string, Shape[]> = {
  skin: [s('toner', '토너', '토너', '스킨', '미스트'), s('jar', '크림, 패드', '크림', '패드', '토너 패드', '밤'), s('dropper', '에센스', '에센스', '세럼', '앰플', '오일'), s('lotion', '로션', '로션', '에멀전', '에멀젼'), s('tube', '튜브', '아이크림', '선크림', '핸드크림', '폼', '클렌징', '팩', '젤')],
  base: [s('cushion', '쿠션', '쿠션', '파우더', '팩트'), s('mascara', '컨실러', '컨실러'), s('lotion', '펌프', '파운데이션', '파데'), s('tube', '튜브', '프라이머', '선크림', '비비', '메이크업 베이스')],
  blush: [s('pan', '동그란 팩트'), s('square', '네모 팩트', '네모', '스퀘어'), s('tint', '리퀴드', '리퀴드')],
  lip: [s('lipstick', '립스틱', '립스틱'), s('tint', '틴트', '틴트', '글로스', '글로우', '래커'), s('balm', '립밤', '립밤', '밤')],
  eye: [s('palette', '팔레트', '팔레트', '섀도', '섀도우'), s('mascara', '마스카라, 라이너', '마스카라', '라이너', '브로우', '픽서'), s('jar', '단지', '글리터', '펄')],
  need: [s('box', '상자', '티슈', '봉투', '마스크', '생리대'), s('pump', '펌프', '샴푸', '린스', '워시', '트리트먼트', '컨디셔너', '비누', '손 세정제', '주방 세제', '주방세제', '디퓨저'), s('jug', '큰 통', '세제', '유연제', '표백제'), s('spray', '스프레이', '스프레이', '세정제', '탈취제', '락스'), s('paste', '튜브', '치약', '크림', '연고'), s('roll', '휴지', '휴지', '타월', '랩', '호일'), s('pads', '화장솜', '화장솜', '면봉', '패드'), s('toothbrush', '칫솔', '칫솔', '면도기'), s('sponge', '수세미', '수세미', '스펀지')],
}

interface Family { label: string, hex: [string, string, string], words: string[] }
const f = (label: string, hex: [string, string, string], ...words: string[]): Family => ({ label, hex, words: [label, ...words] })
/** 립과 블러셔의 색 묶음. hex 는 연한 색, 보통, 진한 색 */
export const FAMILIES: Record<string, Family> = {
  coral: f('코랄', ['#f2977f', '#ec7560', '#d85a45'], '산호', '연어', '자몽'),
  peach: f('피치', ['#f6cdb8', '#f2b08f', '#e8926b'], '살구', '복숭아', '애프리콧'),
  orange: f('오렌지', ['#f0a06c', '#e8683f', '#cf4f28'], '귤', '선셋', '당근'),
  pink: f('핑크', ['#f5c0ca', '#e994aa', '#dc5f82'], '벚꽃', '딸기', '캔디'),
  rose: f('로즈', ['#d98a92', '#c4596a', '#a33f54'], '장미'),
  mauve: f('모브', ['#cdb2d3', '#b18aa4', '#8f6582'], '라벤더', '보라', '퍼플'),
  nude: f('누드', ['#dfb29e', '#c48d78', '#a9735c'], '베이지', '밀크티', '토피'),
  brown: f('브라운', ['#b5836b', '#94604c', '#6e4334'], '카멜', '모카', '초콜릿', '벽돌'),
  red: f('레드', ['#d6452f', '#c8242b', '#a8182a'], '체리', '토마토', '빨강'),
  burgundy: f('버건디', ['#99404f', '#82283a', '#6f1f33'], '와인', '플럼', '자두'),
}
export const SHADES = ['연한 색', '보통', '진한 색']
const COLORED = ['blush', 'lip']
export const hasColors = (group: string | null) => COLORED.includes(group ?? '')

// 색으로 나누지 않는 물건은 이름에 따라 차분한 색 가운데 하나를 쓴다. 같은 이름은 늘 같은 색이다.
const CALM: Record<string, string[]> = {
  skin: ['#c5d6cc', '#e5dccf', '#b9d0e4', '#d9c7cf', '#f0d9a8', '#c9d3df'],
  base: ['#e8c5a4', '#dcb591', '#ead7d0', '#e3bb98'],
  eye: ['#e5c3b0', '#d99b98', '#c9a48f'],
  need: ['#5b9fe2', '#7fb8ee', '#9ccf9f', '#ff9d8a', '#e9c58f', '#f3b9c1', '#c5b2e6', '#8cc4f7'],
  dropper: ['#b98a5c', '#d6a96f', '#9aa88a'],
  mascara: ['#4b3a35', '#6a4b3d', '#8a6550'],
}
const pick = (list: string[], name: string) => list[[...name].reduce((n, c) => (n * 31 + c.codePointAt(0)!) % 9973, 7) % list.length]!

export type Looks = Pick<StockItem, 'kind' | 'category' | 'name'> & Partial<Pick<StockItem, 'shape' | 'color'>>
export const shapesOf = (kind: string, group: string | null) => SHAPES[group ?? ''] ?? SHAPES[kind] ?? SHAPES.need!

/** 색 값은 'coral'(보통)이나 'coral-1'(연한 색), 'coral-3'(진한 색) */
export function parseColor(color?: string | null): { family: string, shade: number } | null {
  const [family = '', n] = (color ?? '').split('-')
  const shade = n ? Number(n) - 1 : 1
  return Object.hasOwn(FAMILIES, family) && [0, 1, 2].includes(shade) ? { family, shade } : null
}
export const colorKey = (family: string, shade: number) => shade === 1 ? family : `${family}-${shade + 1}`

function guessShape(list: Shape[], name: string): string {
  let best = list[0]!.key, len = 0
  // '아이크림'이 '크림'보다, '손 세정제'가 '세정제'보다 정확하므로 가장 긴 말을 따른다.
  for (const x of list) for (const w of x.words) if (w.length > len && name.includes(w)) { best = x.key; len = w.length }
  return best
}
function guessColor(name: string): string | null {
  // '로즈 브라운'처럼 색이 여러 개면 맨 뒤의 색이 본래 색이다.
  let best: string | null = null, at = -1
  for (const [key, x] of Object.entries(FAMILIES)) for (const w of x.words) { const i = name.lastIndexOf(w); if (i > at) { best = key; at = i } }
  if (!best) return null
  return colorKey(best, /연한|라이트|베이비/.test(name) ? 0 : /진한|딥|다크/.test(name) ? 2 : 1)
}

/** 화면에 그릴 모양과 색. family 는 색깔별로 묶을 때 쓰고, 색을 모르면 null */
export function lookOf(x: Looks): { shape: string, color: string | null, family: string | null, hex: string } {
  const list = shapesOf(x.kind, x.category)
  const shape = x.shape && hasArt(x.shape) && list.some(y => y.key === x.shape) ? x.shape : guessShape(list, x.name)
  if (!hasColors(x.category)) return { shape, color: null, family: null, hex: pick(CALM[shape === 'mascara' && x.category === 'base' ? 'base' : shape] ?? CALM[x.category ?? ''] ?? CALM.need!, x.name) }
  const color = parseColor(x.color) ? x.color! : guessColor(x.name)
  const c = parseColor(color)
  return { shape, color, family: c?.family ?? null, hex: c ? FAMILIES[c.family]!.hex[c.shade]! : '#e6d5cf' }
}

/** 색깔별로 묶는다. 많은 색부터 보여주고, 색을 모르는 것은 맨 뒤에 둔다. */
export function byFamily<T extends Looks>(items: T[]): { key: string, label: string, items: T[] }[] {
  const m = new Map<string, T[]>()
  for (const x of items) { const k = lookOf(x).family ?? ''; m.set(k, [...(m.get(k) ?? []), x]) }
  const order = Object.keys(FAMILIES)
  return [...m].sort(([a, x], [b, y]) => Number(!a) - Number(!b) || y.length - x.length || order.indexOf(a) - order.indexOf(b))
    .map(([key, list]) => ({ key, label: FAMILIES[key]?.label ?? '색을 안 고른 것', items: list }))
}
/** 가장 많은 색. 같은 개수면 어느 쪽도 고르지 않는다. */
export function topFamily(items: Looks[]): string {
  const [a, b] = byFamily(items).filter(x => x.key)
  return a && a.items.length > 1 && a.items.length > (b?.items.length ?? 0) ? `${a.label} ${a.items.length}개로 제일 많아요` : ''
}
