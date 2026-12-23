// 날짜는 모두 기기 시간대의 'YYYY-MM-DD' 문자열로 다룬다. toISOString 은 UTC 라서 쓰지 않는다.
const pad = (n: number) => String(n).padStart(2, '0')
export const toIso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const todayIso = () => toIso(new Date())
export const monthOf = (iso: string) => iso.slice(0, 7)

export function parseIso(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number) as [number, number, number]
  return new Date(y, m - 1, d)
}
export function addDays(iso: string, n: number): string {
  const d = parseIso(iso)
  d.setDate(d.getDate() + n)
  return toIso(d)
}
export function addMonths(ym: string, n: number): string {
  const [y, m] = ym.split('-').map(Number) as [number, number]
  return toIso(new Date(y, m - 1 + n, 1)).slice(0, 7)
}
export function monthsBetween(from: string, to: string): number {
  const n = (ym: string) => Number(ym.slice(0, 4)) * 12 + Number(ym.slice(5, 7))
  return n(to) - n(from)
}
export function lastDay(ym: string): number {
  const [y, m] = ym.split('-').map(Number) as [number, number]
  return new Date(y, m, 0).getDate()
}
export const firstOf = (ym: string) => `${ym}-01`
export const lastOf = (ym: string) => `${ym}-${pad(lastDay(ym))}`
/** 31일 결제인데 30일까지 있는 달이면 말일로 당긴다. */
export const dayInMonth = (ym: string, day: number) => `${ym}-${pad(Math.min(day, lastDay(ym)))}`
export const daysBetween = (from: string, to: string) => Math.round((parseIso(to).getTime() - parseIso(from).getTime()) / 864e5)

/** 달력에 그릴 날짜들. 일요일부터 시작하고, 앞뒤 빈칸은 이웃한 달의 날짜로 채운다. */
export function calendarDays(ym: string): string[] {
  const lead = parseIso(firstOf(ym)).getDay()
  const weeks = Math.ceil((lead + lastDay(ym)) / 7)
  return Array.from({ length: weeks * 7 }, (_, i) => addDays(firstOf(ym), i - lead))
}

const STEPS: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }
/** 달력에서 방향키로 옮겨 갈 날짜. 방향키가 아니거나 그 달을 벗어나면 null */
export function arrowDay(iso: string, key: string): string | null {
  const to = STEPS[key] ? addDays(iso, STEPS[key]) : ''
  return monthOf(to) === monthOf(iso) ? to : null
}

export const WEEK = '일월화수목금토'
export function longDate(iso: string): string {
  const d = parseIso(iso)
  return `${d.getMonth() + 1}월 ${d.getDate()}일 ${WEEK[d.getDay()]}요일`
}
export const monthLabel = (ym: string) => `${Number(ym.slice(0, 4))}년 ${Number(ym.slice(5))}월`
export const dday = (n: number) => n === 0 ? '오늘' : n > 0 ? `D-${n}` : '지남'
