import { describe, expect, it } from 'vitest'
import { cutPlans, dailyLimit, homeTip } from '../app/utils/cut'
import type { Entry, Recurring } from '../app/utils/types'

const many = (n: number, category: string, amount: number, x: Partial<Entry> = {}): Entry[] =>
  Array.from({ length: n }, (_, i) => ({ id: `${category}${i}`, date: '2026-12-10', name: category, amount, category, ...x }))
const at = { day: 23, daysLeft: 9, budget: 900000, due: 63000 }
const sub = (amount: number, every = 1) => ({ category: 'sub', amount, every }) as Recurring

describe('하루에 쓸 수 있는 돈', () => {
  it('곧 나갈 결제를 먼저 빼고 백 원 단위로 내린다', () => expect(dailyLimit(159000, 63000, 9)).toBe(10600))
  it('모자라면 0', () => expect(dailyLimit(50000, 63000, 9)).toBe(0))
})
describe('홈의 줄이는 방법', () => {
  it('가장 많이 아낄 수 있는 것 하나를 고른다', () => {
    const t = homeTip({ ...at, entries: [...many(9, 'deli', 20000), ...many(14, 'cafe', 6000)], before: many(6, 'deli', 20000) })!
    expect(t.title).toBe('남은 9일은 배달을 한 번만 시켜요')
    expect(t.save).toEqual({ category: 'deli', from: 3, to: 1, amount: 40000 })
    expect(t.why.join('')).toBe('이번 달에 9번, 180,000원 썼어요. 지난달 같은 날까지보다 60,000원 많아요. 지금처럼 쓰면 3번 더 시키게 돼요.')
  })
  it('지난달 기록이 없으면 비교하지 않는다', () => {
    expect(homeTip({ ...at, entries: many(9, 'deli', 20000), before: [] })!.why.join('')).not.toContain('지난달')
  })
  it('예산을 넘으면 꼭 필요한 돈만 쓰라고 한다', () => {
    const t = homeTip({ ...at, budget: 100000, entries: many(9, 'deli', 20000), before: [] })!
    expect(t.title).toBe('남은 9일은 장보기와 교통비만 써요')
    expect(t.save).toBeUndefined()
  })
  it('지난달보다 적게 쓰고 예산 안이면 칭찬한다', () => {
    const t = homeTip({ ...at, entries: many(4, 'deli', 20000), before: many(9, 'deli', 20000) })!
    expect(t.title).toBe('지금처럼만 쓰면 돼요')
    expect(t.why.join('')).toContain('100,000원 적게 썼어요. 가장 많이 줄인 건 배달이에요.')
  })
  it('줄이기 어려운 돈, 정기결제, 한 번 쓴 돈으로는 말하지 않는다', () => {
    expect(homeTip({ ...at, entries: [...many(20, 'food', 9000), ...many(5, 'cafe', 5000, { recurringId: 'r' }), ...many(1, 'deli', 30000)], before: [] })).toBeNull()
    expect(homeTip({ ...at, entries: [], before: [] })).toBeNull()
  })
  it('달의 첫날과 마지막 날에도 이상한 말을 하지 않는다', () => {
    expect(homeTip({ ...at, day: 1, daysLeft: 31, entries: many(2, 'deli', 20000), before: [] })!.save).toEqual({ category: 'deli', from: 9, to: 4, amount: 100000 })
    expect(homeTip({ ...at, day: 31, daysLeft: 1, entries: many(9, 'deli', 20000), before: [] })).toBeNull()
  })
})
describe('가계부의 줄이는 방법', () => {
  it('많이 아끼는 순서로 세 가지까지', () => {
    const l = cutPlans([...many(9, 'deli', 20000), ...many(14, 'cafe', 6000), ...many(3, 'bag', 5000)], [sub(14900), sub(10900), sub(13500)])
    expect(l.map(p => [p.category, p.from, p.to])).toEqual([['deli', 180000, 80000], ['cafe', 84000, 48000], ['sub', 39300, 28400]])
  })
  it('구독이 하나뿐이거나 적당히 쓰면 비어 있다', () => {
    expect(cutPlans([...many(4, 'deli', 20000), ...many(30, 'food', 9000)], [sub(14900)])).toEqual([])
  })
  it('1년마다 내는 구독은 한 달로 나눠서 본다', () => {
    expect(cutPlans([], [sub(120000, 12), sub(30000)])[0]).toMatchObject({ from: 40000, to: 30000 })
  })
})
