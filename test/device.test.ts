import { expect, it } from 'vitest'
import { isAppleMobile } from '../app/utils/device'

it('아이폰과 아이패드만 골라낸다', () => {
  expect(isAppleMobile('Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) Safari/604.1', 5)).toBe(true)
  expect(isAppleMobile('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/605.1.15', 5)).toBe(true)
  expect(isAppleMobile('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/605.1.15', 0)).toBe(false)
  expect(isAppleMobile('Mozilla/5.0 (Linux; Android 10; K) Chrome/143.0.0.0 Mobile', 5)).toBe(false)
  expect(isAppleMobile('Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/143.0.0.0', 10)).toBe(false)
})
