import { describe, expect, it } from 'vitest'
import { addDays, addMonths, arrowDay, calendarDays, dayInMonth, daysBetween } from '../app/utils/dates'
import { afterWithholding, everyLabel, heatOf, isActive, monthEntries, nextPayment, occurrence, parseWon, perMonth, spentWon, sum, totalsBy } from '../app/utils/money'
import { parseBackup } from '../app/utils/backup'
import type { Recurring } from '../app/utils/types'

const rec = (x: Partial<Recurring> = {}): Recurring => ({ id: 'r', name: '구독', amount: 1000, category: 'sub', day: 31, starts_on: '2026-01-01', ends_on: null, ...x })

describe('날짜', () => {
  it('31일 결제는 짧은 달에서 말일로 당긴다', () => {
    expect(dayInMonth('2026-02', 31)).toBe('2026-02-28')
    expect(dayInMonth('2028-02', 30)).toBe('2028-02-29')
    expect(dayInMonth('2026-04', 31)).toBe('2026-04-30')
  })
  it('해를 넘긴다', () => {
    expect(addMonths('2026-12', 1)).toBe('2027-01')
    expect(addMonths('2026-01', -1)).toBe('2025-12')
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(daysBetween('2026-12-22', '2027-01-03')).toBe(12)
  })
})
describe('정기결제', () => {
  it('결제일이 오기 전에는 들어가지 않는다', () => {
    expect(occurrence(rec({ day: 25 }), '2026-12', '2026-12-24')).toBeNull()
    expect(occurrence(rec({ day: 25 }), '2026-12', '2026-12-25')).toBe('2026-12-25')
  })
  it('등록 기간 밖의 달에는 들어가지 않는다', () => {
    const r = rec({ day: 5, starts_on: '2026-11-01', ends_on: '2026-11-30' })
    expect(occurrence(r, '2026-10', '2026-12-22')).toBeNull()
    expect(occurrence(r, '2026-11', '2026-12-22')).toBe('2026-11-05')
    expect(occurrence(r, '2026-12', '2026-12-22')).toBeNull()
  })
  it('다음 결제일을 찾는다', () => {
    expect(nextPayment(rec({ day: 22 }), '2026-12-22')).toBe('2026-12-22')
    expect(nextPayment(rec({ day: 3 }), '2026-12-22')).toBe('2027-01-03')
  })
  it('어제 끝낸 결제는 쓰는 중이 아니다', () => {
    expect(isActive(rec({ ends_on: '2026-12-21' }), '2026-12-22')).toBe(false)
    expect(isActive(rec(), '2026-12-22')).toBe(true)
  })
})
describe('몇 개월마다 내는 결제', () => {
  const rent = rec({ name: '월세', amount: 1500000, day: 5, every: 3, anchor: '2027-01-01', starts_on: '2026-12-01' })
  it('내는 달에만 들어간다', () => {
    const paid = ['2026-12', '2027-01', '2027-02', '2027-03', '2027-04', '2028-01'].map(m => occurrence(rent, m, '2028-12-31'))
    expect(paid).toEqual([null, '2027-01-05', null, null, '2027-04-05', '2028-01-05'])
  })
  it('기준 달보다 앞선 달도 간격을 지킨다', () => {
    const r = rec({ day: 5, every: 3, anchor: '2027-01-01', starts_on: '2026-01-01' })
    expect(['2026-10', '2026-11', '2026-12'].map(m => occurrence(r, m, '2028-12-31'))).toEqual(['2026-10-05', null, null])
  })
  it('다음 결제일을 해를 넘겨 찾는다', () => {
    expect(nextPayment(rent, '2026-12-23')).toBe('2027-01-05')
    expect(nextPayment(rent, '2027-01-05')).toBe('2027-01-05')
    expect(nextPayment(rent, '2027-01-06')).toBe('2027-04-05')
    expect(nextPayment(rec({ day: 1, every: 12, anchor: '2026-12-01' }), '2026-12-23')).toBe('2027-12-01')
  })
  it('한 달 몫과 간격 이름', () => {
    expect([perMonth(rent), perMonth(rec())]).toEqual([500000, 1000])
    expect([everyLabel(), everyLabel(3), everyLabel(12)]).toEqual(['매달', '3개월마다', '1년마다'])
  })
})
describe('돌려받은 돈', () => {
  const l = monthEntries('2026-12', [
    { id: 'a', spent_on: '2026-12-03', name: '교통카드', amount: 60000, category: 'bus' },
    { id: 'b', spent_on: '2026-12-18', name: 'K-패스 환급', amount: 15000, category: 'bus', kind: 'refund' },
    { id: 'c', spent_on: '2026-12-20', name: '파스타', amount: 68000, category: 'food', dating: true },
  ], [], '2026-12-23')
  it('쓴 돈과 분류 합계에서 뺀다', () => {
    expect(sum(l)).toBe(113000)
    expect(totalsBy(l)).toEqual([{ category: 'food', amount: 68000 }, { category: 'bus', amount: 45000, back: 15000 }])
  })
  it('데이트 표시를 가계부 줄까지 옮긴다', () => expect(l.filter(e => e.dating).map(e => e.name)).toEqual(['파스타']))
  it('돌려받은 금액 앞에는 + 를 붙인다', () => expect([spentWon(-15000), spentWon(60000)]).toEqual(['+15,000원', '60,000원']))
})
describe('달력', () => {
  it('일요일부터 시작하고 이웃한 달로 앞뒤를 채운다', () => {
    const d = calendarDays('2026-12')
    expect([d.length, d[0], d[2], d[34]]).toEqual([35, '2026-11-29', '2026-12-01', '2027-01-02'])
  })
  it('네 주나 여섯 주인 달도 그린다', () => {
    expect(calendarDays('2026-02')).toHaveLength(28)
    expect(calendarDays('2026-08')).toHaveLength(42)
  })
  it('방향키로 하루나 한 주씩 옮기고 그 달을 벗어나지 않는다', () => {
    expect(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].map(k => arrowDay('2026-12-15', k)))
      .toEqual(['2026-12-14', '2026-12-16', '2026-12-08', '2026-12-22'])
    expect([arrowDay('2026-12-01', 'ArrowLeft'), arrowDay('2026-12-28', 'ArrowDown'), arrowDay('2026-12-15', 'Enter')]).toEqual([null, null, null])
  })
  it('쓴 돈에 따라 색을 다섯 단계로 나눈다', () => {
    expect([9999, 10000, 30000, 50000, 99999, 100000, 700000].map(heatOf)).toEqual([0, 1, 2, 3, 3, 4, 4])
  })
})
describe('가계부', () => {
  it('직접 쓴 지출과 정기결제를 최근 순으로 합친다', () => {
    const l = monthEntries('2026-12', [
      { id: 'a', spent_on: '2026-12-10', name: '커피', amount: 4500, category: 'cafe' },
      { id: 'b', spent_on: '2026-11-10', name: '지난달', amount: 1, category: 'cafe' },
    ], [rec({ day: 15 })], '2026-12-22')
    expect(l.map(x => x.name)).toEqual(['구독', '커피'])
  })
  it('분류별로 더해 큰 순서로 정렬한다', () => {
    expect(totalsBy([{ category: 'a', amount: 1 }, { category: 'b', amount: 5 }, { category: 'a', amount: 2 }]))
      .toEqual([{ category: 'b', amount: 5 }, { category: 'a', amount: 3 }])
  })
  it('금액 글자를 숫자로 바꾼다', () => {
    expect(parseWon('1,234,500원')).toBe(1234500)
    expect(parseWon('')).toBe(0)
  })
  it('3.3%를 뺀다', () => expect(afterWithholding(250000)).toBe(241750))
})
describe('백업 파일', () => {
  it('다른 파일은 거절한다', () => {
    expect(() => parseBackup('아무 글')).toThrow('읽을 수 없어요')
    expect(() => parseBackup('{}')).toThrow('백업 파일이 아니에요')
    expect(() => parseBackup('null')).toThrow('백업 파일이 아니에요')
    expect(() => parseBackup('{"app":"dotori-dashboard","version":1}')).toThrow('빠져')
  })
})
