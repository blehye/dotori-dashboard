import { describe, expect, it } from 'vitest'
import { distanceKm, nearestKm } from '../app/utils/areas'

describe('직장까지의 거리', () => {
  it('어림값이 맞다', () => {
    expect(distanceKm('서울 중구', '서울 종로구')).toBeLessThan(6)
    expect(distanceKm('서울 중구', '경기 수원시')).toBeGreaterThan(27)
    expect(distanceKm('서울 중구', '경기 수원시')).toBeLessThan(37)
  })
  it('여러 곳이면 가까운 곳, 모르면 null', () => {
    expect(nearestKm('서울 중구', '서울', ['강동구', '중구'])).toBe(0)
    expect(nearestKm('서울 중구', '경기', ['수원시장안구'])).toBeGreaterThan(20)
    expect(nearestKm('서울 중구', '경기', ['없는시'])).toBeNull()
    expect(nearestKm('서울 중구', '경기', [])).toBeNull()
  })
})
