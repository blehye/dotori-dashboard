import type { Entry, Recurring } from './types'
import { categoryOf } from './categories'
import { monthOf } from './dates'
import { perMonth, sum, won } from './money'

/**
 * 줄이기 쉬운 분류. times 는 한 달에 이만큼이면 괜찮다고 보는 횟수.
 * 식비, 주거, 통신, 교통, 경조사처럼 줄이기 어려운 돈은 여기에 넣지 않는다.
 */
interface CutRule { times: number, plan: string, only: (n: number) => string, stop: string, more: (n: number) => string, tip: string }
export const CUT_RULES: Record<string, CutRule> = {
  deli: { times: 4, plan: '배달은 일주일에 한 번만', only: n => `배달을 ${count(n)}만 시켜요`, stop: '배달을 쉬어요', more: n => `${n}번 더 시키게 돼요`, tip: '꼭 먹고 싶은 날은 포장으로 바꿔요. 배달비가 빠져요.' },
  cafe: { times: 8, plan: '카페는 일주일에 두 번만', only: n => `카페에 ${count(n)}만 가요`, stop: '카페를 쉬어요', more: n => `${n}번 더 가게 돼요`, tip: '나머지 날은 집이나 회사에서 마셔요.' },
  bag: { times: 2, plan: '쇼핑은 한 달에 두 번만', only: n => `쇼핑을 ${count(n)}만 해요`, stop: '쇼핑을 쉬어요', more: n => `${n}번 더 사게 돼요`, tip: '사고 싶은 것은 창고의 고민 목록에 먼저 적어 둬요.' },
  fun: { times: 2, plan: '문화생활은 한 달에 두 번만', only: n => `문화생활을 ${count(n)}만 즐겨요`, stop: '돈 안 드는 문화생활을 즐겨요', more: n => `${n}번 더 쓰게 돼요`, tip: '무료 전시나 문화의 날 할인을 먼저 찾아봐요.' },
  beauty: { times: 1, plan: '미용은 한 달에 한 번만', only: n => `미용에 ${count(n)}만 써요`, stop: '미용에 쓰는 돈을 쉬어요', more: n => `${n}번 더 쓰게 돼요`, tip: '새로 사기 전에 창고에 남은 화장품을 먼저 봐요.' },
}
const count = (n: number) => n <= 4 ? `${['', '한', '두', '세', '네'][n]} 번` : `${n}번`
const floor100 = (n: number) => Math.floor(n / 100) * 100
/** 받침이 있으면 '이에요', 없으면 '예요' */
const isWord = (s: string) => `${s}${(s.charCodeAt(s.length - 1) - 0xAC00) % 28 ? '이에요' : '예요'}`

/** 분류마다 직접 쓴 횟수와 금액. 정기결제와 돌려받은 돈은 세지 않는다. */
function useOf(entries: Entry[], category: string) {
  const list = entries.filter(e => e.category === category && !e.recurringId && e.amount > 0)
  return { times: list.length, amount: sum(list) }
}

/** 하루에 쓸 수 있는 돈. 이번 달에 곧 나갈 결제를 먼저 뺀다. */
export const dailyLimit = (left: number, due: number, daysLeft: number) => Math.max(0, floor100((left - due) / daysLeft))

export interface HomeTip {
  title: string
  /** why 의 앞부분, 굵게 보일 부분, 뒷부분 */
  why: [string, string, string]
  how: string
  /** 지금처럼 쓰면 할 횟수(from), 줄인 횟수(to), 아끼는 돈 */
  save?: { category: string, from: number, to: number, amount: number }
}
interface TipInput {
  /** 이번 달, 그리고 지난달 같은 날까지의 기록 */
  entries: Entry[], before: Entry[]
  /** 오늘이 며칠인지, 오늘까지 넣어서 센 남은 날 */
  day: number, daysLeft: number
  budget: number
  /** 이번 달에 곧 나갈 결제 */
  due: number
}

/** 홈에 보여줄, 이번 달에 할 일 한 가지. 할 말이 없으면 null */
export function homeTip({ entries, before, day, daysLeft, budget, due }: TipInput): HomeTip | null {
  const total = sum(entries), last = sum(before)
  const when = daysLeft === 1 ? '오늘은' : `남은 ${daysLeft}일은`
  if (budget && total > budget) {
    return {
      title: `${when} 장보기와 교통비만 써요`,
      why: ['', `예산을 ${won(total - budget)} 넘었어요.`, due ? ` 곧 나갈 결제도 ${won(due)} 있어요.` : ''],
      how: '쇼핑과 문화생활은 다음 달 1일부터 다시 시작해요.',
    }
  }
  // 달 초에는 며칠 기록만으로 크게 부풀지 않도록 적어도 7일로 나눈다. 오늘 쓴 돈은 이미 들어 있으니 내일부터만 센다.
  const pace = (n: number) => n / Math.max(day, 7) * (daysLeft - 1)
  if (day >= 7 && before.length && total < last) {
    const left = budget - total - due - pace(sum(entries.filter(e => !e.recurringId)))
    if (!budget || left >= 0) {
      const less = [...new Set(before.map(e => e.category))]
        .map(c => ({ c, n: sum(before.filter(e => e.category === c)) - sum(entries.filter(e => e.category === c)) }))
        .sort((a, b) => b.n - a.n)[0]!
      return {
        title: '지금처럼만 쓰면 돼요',
        why: ['지난달 같은 날까지보다 ', `${won(last - total)} 적게 썼어요.`, ` 가장 많이 줄인 건 ${isWord(categoryOf(less.c).label)}.`],
        how: budget ? `이대로면 예산에서 ${won(Math.floor(left / 10000) * 10000)}쯤 남아요.` : '한 달 예산을 정하면 얼마나 남을지도 알려줘요.',
      }
    }
  }
  const best = Object.entries(CUT_RULES).map(([category, rule]) => {
    const now = useOf(entries, category), from = Math.round(pace(now.times)), to = Math.min(from, Math.round(rule.times / 30 * (daysLeft - 1)))
    return { category, rule, now, from, to, amount: now.times < 2 ? 0 : floor100(now.amount / now.times * (from - to)) }
  }).sort((a, b) => b.amount - a.amount)[0]!
  if (!best.amount) return null
  const { category, rule, now, from, to, amount } = best
  const up = now.amount - useOf(before, category).amount
  return {
    title: `${when} ${to ? rule.only(to) : rule.stop}`,
    why: [`이번 달에 ${now.times}번, ${won(now.amount)} 썼어요. `, before.length && up > 0 ? `지난달 같은 날까지보다 ${won(up)} 많아요.` : '', ` 지금처럼 쓰면 ${rule.more(from)}.`],
    how: rule.tip,
    save: { category, from, to, amount },
  }
}

export interface CutPlan { category: string, title: string, times: string, from: number, to: number }

/** 한 달 기록에서 줄일 수 있는 것을 많이 아끼는 순서로 세 가지까지 */
export function cutPlans(entries: Entry[], recurring: Recurring[]): CutPlan[] {
  const plans: CutPlan[] = Object.entries(CUT_RULES).flatMap(([category, rule]) => {
    const { times, amount } = useOf(entries, category)
    if (times <= rule.times) return []
    return [{ category, title: rule.plan, times: `${times}번 → ${rule.times}번`, from: amount, to: amount - floor100(amount / times * (times - rule.times)) }]
  })
  const subs = recurring.filter(r => r.category === 'sub').map(perMonth)
  if (subs.length > 1) {
    const from = Math.round(subs.reduce((a, b) => a + b, 0))
    plans.push({ category: 'sub', title: '안 쓰는 구독 하나 끊기', times: `${subs.length}개 → ${subs.length - 1}개`, from, to: from - Math.round(Math.min(...subs)) })
  }
  return plans.filter(p => p.from - p.to >= 1000).sort((a, b) => (b.from - b.to) - (a.from - a.to)).slice(0, 3)
}

/** 같은 날까지의 기록만 남긴다. */
export const untilDay = (entries: Entry[], day: number) => entries.filter(e => Number(e.date.slice(8)) <= day)
/** 이번 달 안에 나갈 결제만 남긴다. */
export const dueIn = <T extends { date: string }>(list: T[], ym: string) => list.filter(x => monthOf(x.date) === ym)
