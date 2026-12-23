import { describe, expect, it } from 'vitest'
import { addDays, addMonths, arrowDay, calendarDays, dayInMonth, daysBetween } from '../app/utils/dates'
import { afterWithholding, heatOf, isActive, monthEntries, nextPayment, occurrence, parseWon, totalsBy } from '../app/utils/money'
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
