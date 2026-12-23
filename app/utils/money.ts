import type { Entry, Expense, Recurring } from './types'
import { addMonths, dayInMonth, monthOf, monthsBetween } from './dates'

export const won = (n: number) => `${Math.round(n).toLocaleString('ko-KR')}원`
export const parseWon = (s: string) => Number(s.replace(/\D/g, '').slice(0, 12)) || 0
/** 가계부 한 줄이나 하루의 금액. 돌려받은 돈은 앞에 + 를 붙인다. */
export const spentWon = (n: number) => n < 0 ? `+${won(-n)}` : won(n)
export const sum = (l: { amount: number }[]) => l.reduce((t, x) => t + x.amount, 0)

/** 3.3% 원천징수(소득세 3% + 지방소득세 0.3%)를 뺀 어림 금액 */
export const afterWithholding = (gross: number) => gross - Math.round(gross * 0.033)

/** 분류별 합계를 큰 순서로. back 은 그 가운데 돌려받은 돈 */
export function totalsBy<T extends { amount: number, category: string }>(list: T[]): { category: string, amount: number, back?: number }[] {
  const m = new Map<string, { category: string, amount: number, back?: number }>()
  for (const x of list) {
    const t = m.get(x.category) ?? { category: x.category, amount: 0 }
    t.amount += x.amount
    if (x.amount < 0) t.back = (t.back ?? 0) - x.amount
    m.set(x.category, t)
  }
  return [...m.values()].sort((a, b) => b.amount - a.amount)
}

/** 내는 달인지. 매달이 아니면 anchor 에서 every 개월씩 떨어진 달에만 낸다. */
export function isPayMonth(r: Pick<Recurring, 'every' | 'anchor'>, ym: string): boolean {
  if (!r.anchor || (r.every ?? 1) === 1) return true
  return monthsBetween(monthOf(r.anchor), ym) % r.every! === 0
}
export const perMonth = (r: Pick<Recurring, 'amount' | 'every'>) => r.amount / (r.every ?? 1)
/** '매달', '3개월마다', '1년마다' */
export const everyLabel = (every = 1) => every === 1 ? '매달' : every === 12 ? '1년마다' : `${every}개월마다`

/** 그 달의 결제일. 내는 달이 아니거나, 아직 오지 않았거나, 등록 기간 밖이면 null */
export function occurrence(r: Recurring, ym: string, today: string): string | null {
  const d = dayInMonth(ym, r.day)
  return isPayMonth(r, ym) && d <= today && d >= r.starts_on && (!r.ends_on || d <= r.ends_on) ? d : null
}
export const isActive = (r: Recurring, today: string) => !r.ends_on || r.ends_on >= today

export function nextPayment(r: Recurring, today: string): string {
  let ym = monthOf(today)
  while (!isPayMonth(r, ym) || dayInMonth(ym, r.day) < today) ym = addMonths(ym, 1)
  return dayInMonth(ym, r.day)
}

/** 직접 쓴 지출과 정기결제를 합친 한 달 가계부. 최근 날짜가 먼저 온다. */
export function monthEntries(ym: string, expenses: Expense[], recurring: Recurring[], today: string): Entry[] {
  const own: Entry[] = expenses
    .filter(x => monthOf(x.spent_on) === ym)
    .sort((a, b) => (b.created_at ?? '').localeCompare(a.created_at ?? ''))
    .map(x => ({ id: x.id, date: x.spent_on, name: x.name, amount: x.kind === 'refund' ? -x.amount : x.amount, category: x.category, ...(x.dating && { dating: true }) }))
  const auto = recurring.flatMap((r): Entry[] => {
    const date = occurrence(r, ym, today)
    return date ? [{ id: `${r.id}:${ym}`, date, name: r.name, amount: r.amount, category: r.category, recurringId: r.id, every: r.every ?? 1 }] : []
  })
  return [...own, ...auto].sort((a, b) => b.date.localeCompare(a.date))
}

/** 달력 칸의 색 단계. 마지막 단계는 그 이상 전부 */
export const HEAT = [[10000, '1만원 미만'], [30000, '3만원 미만'], [50000, '5만원 미만'], [100000, '10만원 미만'], [Infinity, '10만원 이상']] as const
export const heatOf = (amount: number) => HEAT.findIndex(([under]) => amount < under)

/** 28000000 → '2,800만원', 215000 → '21.5만원' */
export const manwon = (n: number) => `${(Math.round(n / 1000) / 10).toLocaleString('ko-KR')}만원`
