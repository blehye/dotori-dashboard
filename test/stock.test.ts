import { describe, expect, it } from 'vitest'
import { NAV, orderNav } from '../app/utils/nav'
import { byFamily, lookOf, topFamily } from '../app/utils/stock-look'
import { acorns, addedOn, expiry, isLow, knownKinds, ownText, savedMoney } from '../app/utils/stock'
import { parseBackup } from '../app/utils/backup'
import type { StockItem, Wish } from '../app/utils/types'

const item = (x: Partial<StockItem>): StockItem => ({ id: 'i', kind: 'need', category: null, name: '치약', qty: 1, expires: null, fresh: false, keep_one: false, created_at: '2026-12-01T00:00:00Z', ...x })
const wish = (x: Partial<Wish>): Wish => ({ id: 'w', kind: 'need', category: null, name: '디퓨저', price: 1000, bought: null, created_at: '2026-12-01T00:00:00Z', ...x })

describe('메뉴 순서', () => {
  it('정하지 않았으면 처음 순서', () => expect(orderNav(null)).toEqual(NAV))
  it('정한 순서를 따르고, 빠진 메뉴는 뒤에 붙고, 없는 메뉴와 겹친 메뉴는 뺀다', () => {
    const got = orderNav(['/events', '/old', '/', '/events']).map(n => n.to)
    expect(got.slice(0, 2)).toEqual(['/events', '/'])
    expect([...got].sort()).toEqual(NAV.map(n => n.to).sort())
  })
})
describe('창고', () => {
  it('모르는 종류는 빼고 정해진 순서로 보여준다', () => expect(knownKinds(['cosmetic', 'x', 'need'])).toEqual(['cosmetic', 'need']))
  it('유통기한은 두 달 안이면 가깝다고 알린다', () => {
    expect(expiry('2026-11', '2026-12-23')).toEqual({ text: '유통기한 지남', near: true })
    expect(expiry('2027-01', '2026-12-23')).toEqual({ text: '다음 달까지', near: true })
    expect(expiry('2027-02', '2026-12-23')).toEqual({ text: '2027년 2월까지', near: true })
    expect(expiry('2027-03', '2026-12-23').near).toBe(false)
    expect(expiry(null, '2026-12-23').near).toBe(false)
  })
  it('1개 남으면 살 때라고 알리되, 하나만 있으면 되는 물건은 다 썼을 때만 알린다', () => {
    expect([2, 1, 0].map(qty => isLow(item({ qty })))).toEqual([false, true, true])
    expect([1, 0].map(qty => isLow(item({ qty, keep_one: true })))).toEqual([false, true])
    expect(isLow(item({ kind: 'cosmetic' }))).toBe(false)
  })
  it('가진 개수를 알려준다', () => {
    const list = [item({ qty: 2 }), item({ id: 'a', kind: 'cosmetic', category: 'lip' }), item({ id: 'b', kind: 'cosmetic', category: 'lip' })]
    expect(ownText(list, 'need', null, ' 치약 ')).toBe('치약 2개 있어요')
    expect(ownText(list, 'need', null, '샴푸')).toBe('생필품 1가지 있어요')
    expect(ownText(list, 'cosmetic', 'lip')).toBe('립 2개 있어요')
    const lips = ['코랄 틴트', '산호 립스틱', '와인 립스틱'].map((name, i) => item({ id: `l${i}`, kind: 'cosmetic', category: 'lip', name }))
    expect(ownText(lips, 'cosmetic', 'lip', '연어빛 립밤')).toBe('립 3개 있어요. 비슷한 코랄 색이 2개예요')
    expect(ownText(lips, 'cosmetic', 'lip', '핑크 틴트')).toBe('립 3개 있어요')
  })
  it('적은 날을 보여주고, 안 산 것만 모은 돈으로 센다', () => {
    const w = wish({ created_at: new Date(2026, 11, 20, 23).toISOString() })
    expect(addedOn(w, '2026-12-23')).toBe('12월 20일 등록')
    expect(addedOn(w, '2027-01-02')).toBe('2026년 12월 20일 등록')
    expect(savedMoney([wish({ bought: false }), wish({ bought: true }), wish({})])).toBe(1000)
  })
  it('도토리는 유리병에 들어가는 만큼만 담고, 많이 모으면 하나의 값을 올린다', () => {
    expect([0, 4999, 50000, 94999, 95000, 1e6].map(acorns)).toEqual([[5000, 0], [5000, 0], [5000, 10], [5000, 18], [10000, 9], [100000, 10]].map(([unit, count]) => ({ unit, count })))
  })
  it('이름으로 모양과 색을 짐작하고, 직접 고른 것이 있으면 그것을 따른다', () => {
    const look = (category: string | null, name: string, more = {}) => { const { shape, color } = lookOf({ kind: category ? 'cosmetic' : 'need', category, name, ...more }); return [shape, color] }
    expect(look('lip', '연한 코랄 틴트')).toEqual(['tint', 'coral-1'])
    expect(look('blush', '로즈 브라운')).toEqual(['pan', 'brown'])
    expect(look('lip', '이름 없는 립')).toEqual(['lipstick', null])
    expect(look('lip', '코랄 틴트', { shape: 'balm', color: 'red-3' })).toEqual(['balm', 'red-3'])
    expect(look('lip', '코랄 틴트', { shape: 'paste', color: 'constructor' })).toEqual(['tint', 'coral'])
    expect(look('skin', '아이크림')).toEqual(['tube', null])
    expect(look('skin', '토너 패드')).toEqual(['jar', null])
    expect(look('skin', '수분 크림')).toEqual(['jar', null])
    expect(look(null, '손 세정제')).toEqual(['pump', null])
    expect(look(null, '욕실 세정제')).toEqual(['spray', null])
  })
  it('많은 색부터 묶고, 색을 모르는 것은 맨 뒤에 둔다', () => {
    const lips = ['가', '나', '다', '레드 립', '코랄 립', '산호 립'].map(name => item({ kind: 'cosmetic', category: 'lip', name }))
    expect(byFamily(lips).map(f => [f.label, f.items.length])).toEqual([['코랄', 2], ['레드', 1], ['색을 안 고른 것', 3]])
    expect(topFamily(lips)).toBe('코랄 2개로 제일 많아요')
    expect(topFamily(lips.slice(0, 4))).toBe('')
  })
  it('창고가 없던 예전 백업도 읽고, 망가진 창고는 거절한다', () => {
    const old = { app: 'dotori-dashboard', version: 1, expenses: [], recurring: [], incomes: [] }
    expect(parseBackup(JSON.stringify(old)).stock).toBeUndefined()
    expect(() => parseBackup(JSON.stringify({ ...old, stock: { items: 1 } }))).toThrow('창고')
    const photos = (data: string) => JSON.stringify({ ...old, stock: { items: [], wishes: [], prefs: {}, photos: [{ id: 'p', item_id: 'i', data }] } })
    expect(parseBackup(photos('data:image/jpeg;base64,AAAA')).stock?.photos).toHaveLength(1)
    expect(() => parseBackup(photos('https://example.com/a.jpg'))).toThrow('사진')
  })
})
