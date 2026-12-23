import type { StockItem, Wish } from './types'
import { addMonths, toIso } from './dates'
import { FAMILIES, lookOf } from './stock-look'

export interface StockKind { label: string, /** 창고에서 놓이는 자리 */ place: string, icon: string, about: string, /** 1개 남으면 살 때라고 알려준다 */ restock?: boolean, /** 하나씩 따로 적고 분류로 나눈다 */ groups?: Record<string, { label: string, icon: string }>, example: string }

// 창고에 넣을 수 있는 종류. 피규어, 키링처럼 개수만 세는 종류는 한 줄만 더하면 된다.
export const STOCK_KINDS: Record<string, StockKind> = {
  cosmetic: { label: '화장품', place: '화장대', icon: 'lip', about: '기초, 베이스, 블러셔, 립, 아이', example: '예: 코랄 틴트', groups: {
    skin: { label: '기초', icon: 'drop' }, base: { label: '베이스', icon: 'base' }, blush: { label: '블러셔', icon: 'brush' }, lip: { label: '립', icon: 'lip' }, eye: { label: '아이', icon: 'eye' },
  } },
  need: { label: '생필품', place: '생필품 선반', icon: 'pump', about: '치약, 휴지처럼 떨어지면 다시 사는 것', restock: true, example: '예: 샴푸' },
}
export const kindOf = (key: string): StockKind => STOCK_KINDS[key] ?? { label: '기타', place: '기타', icon: 'box', about: '', example: '' }
export const groupLabel = (kind: string, group: string | null) => kindOf(kind).groups?.[group ?? '']?.label ?? kindOf(kind).label
/** 저장된 종류를 정해진 순서로. 지금은 없는 종류는 뺀다. */
export const knownKinds = (saved: string[]) => Object.keys(STOCK_KINDS).filter(k => saved.includes(k))

/** 다시 살 때가 됐는지. 하나만 있으면 되는 물건은 다 썼을 때만 알려준다. */
export const isLow = (i: StockItem) => !!kindOf(i.kind).restock && i.qty <= (i.keep_one ? 0 : 1)

/** 고민 목록에 적은 날. 올해가 아니면 연도도 붙인다. */
export function addedOn(w: Pick<Wish, 'created_at'>, today: string): string {
  const [y, m, d] = toIso(new Date(w.created_at)).split('-').map(Number)
  return `${y === Number(today.slice(0, 4)) ? '' : `${y}년 `}${m}월 ${d}일 등록`
}
/** 유리병에 담을 도토리. 병에 다 들어가도록, 많이 모으면 도토리 하나의 값을 올린다. */
export const JAR = 18
export function acorns(saved: number): { unit: number, count: number } {
  let unit = 5000
  while (saved / unit >= JAR + 1) unit *= String(unit).startsWith('5') ? 2 : 5
  return { unit, count: Math.floor(saved / unit) }
}
export const savedMoney = (list: Wish[]) => list.filter(w => w.bought === false).reduce((t, w) => t + w.price, 0)

/** 유통기한(YYYY-MM)을 읽기 쉽게. 두 달 안이면 near */
export function expiry(expires: string | null, today: string): { text: string, near: boolean } {
  if (!expires) return { text: '유통기한 안 적음', near: false }
  const now = today.slice(0, 7)
  const text = expires < now ? '유통기한 지남' : expires === now ? '이번 달까지' : expires === addMonths(now, 1) ? '다음 달까지' : `${Number(expires.slice(0, 4))}년 ${Number(expires.slice(5))}월까지`
  return { text, near: expires <= addMonths(now, 2) }
}

/** 사기 전에 보여주는 말. 같은 이름이나 비슷한 색이 있으면 그 개수를, 없으면 종류 전체를 알려준다. */
export function ownText(items: StockItem[], kind: string, group: string | null, name = ''): string {
  const mine = items.filter(i => i.kind === kind)
  if (kindOf(kind).groups) {
    const own = mine.filter(i => i.category === group), n = own.length
    const family = name.trim() ? lookOf({ kind, category: group, name }).family : null
    const same = family ? own.filter(i => lookOf(i).family === family).length : 0
    if (same) return `${groupLabel(kind, group)} ${n}개 있어요. 비슷한 ${FAMILIES[family!]!.label} 색이 ${same}개예요`
    return n ? `${groupLabel(kind, group)} ${n}개 있어요` : `${groupLabel(kind, group)} 등록한 것이 없어요`
  }
  const same = mine.find(i => i.name === name.trim())
  if (same) return `${same.name} ${same.qty}개 있어요`
  return mine.length ? `${kindOf(kind).label} ${mine.length}가지 있어요` : `${kindOf(kind).label} 등록한 것이 없어요`
}
