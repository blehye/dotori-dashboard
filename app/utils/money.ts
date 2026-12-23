import type { Entry, Expense, Recurring } from './types'
import { addMonths, dayInMonth, monthOf } from './dates'

export const won = (n: number) => `${Math.round(n).toLocaleString('ko-KR')}원`
export const parseWon = (s: string) => Number(s.replace(/\D/g, '').slice(0, 12)) || 0
export const sum = (l: { amount: number }[]) => l.reduce((t, x) => t + x.amount, 0)

/** 3.3% 원천징수(소득세 3% + 지방소득세 0.3%)를 뺀 어림 금액 */
export const afterWithholding = (gross: number) => gross - Math.round(gross * 0.033)

export function totalsBy<T extends { amount: number, category: string }>(list: T[]): { category: string, amount: number }[] {
  const m = new Map<string, number>()
  for (const x of list) m.set(x.category, (m.get(x.category) ?? 0) + x.amount)
  return [...m].map(([category, amount]) => ({ category, amount })).sort((a, b) => b.amount - a.amount)
}

/** 그 달의 결제일. 아직 오지 않았거나 등록 기간 밖이면 null */
export function occurrence(r: Recurring, ym: string, today: string): string | null {
  const d = dayInMonth(ym, r.day)
  return d <= today && d >= r.starts_on && (!r.ends_on || d <= r.ends_on) ? d : null
}
export const isActive = (r: Recurring, today: string) => !r.ends_on || r.ends_on >= today

export function nextPayment(r: Recurring, today: string): string {
  const ym = monthOf(today), d = dayInMonth(ym, r.day)
  return d >= today ? d : dayInMonth(addMonths(ym, 1), r.day)
}

/** 직접 쓴 지출과 정기결제를 합친 한 달 가계부. 최근 날짜가 먼저 온다. */
export function monthEntries(ym: string, expenses: Expense[], recurring: Recurring[], today: string): Entry[] {
  const own: Entry[] = expenses
    .filter(x => monthOf(x.spent_on) === ym)
    .sort((a, b) => (b.created_at ?? '').localeCompare(a.created_at ?? ''))
    .map(x => ({ id: x.id, date: x.spent_on, name: x.name, amount: x.amount, category: x.category }))
  const auto = recurring.flatMap((r): Entry[] => {
    const date = occurrence(r, ym, today)
    return date ? [{ id: `${r.id}:${ym}`, date, name: r.name, amount: r.amount, category: r.category, recurringId: r.id }] : []
  })
  return [...own, ...auto].sort((a, b) => b.date.localeCompare(a.date))
}

/** 달력 칸의 색 단계. 마지막 단계는 그 이상 전부 */
export const HEAT = [[10000, '1만원 미만'], [30000, '3만원 미만'], [50000, '5만원 미만'], [100000, '10만원 미만'], [Infinity, '10만원 이상']] as const
export const heatOf = (amount: number) => HEAT.findIndex(([under]) => amount < under)

/** 28000000 → '2,800만원', 215000 → '21.5만원' */
export const manwon = (n: number) => `${(Math.round(n / 1000) / 10).toLocaleString('ko-KR')}만원`
