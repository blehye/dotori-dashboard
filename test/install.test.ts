import { expect, it } from 'vitest'
import { installDevice, isKakao } from '../app/utils/install'

it('기기에 맞는 설치 안내를 고른다', () => {
  expect(installDevice('Mozilla/5.0 (Linux; Android 10; K) Chrome/143.0.0.0 Mobile', 5)).toBe('galaxy')
  expect(installDevice('Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) Safari/604.1', 5)).toBe('iphone')
  expect(installDevice('Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/143.0.0.0', 10)).toBe('windows')
  expect(installDevice('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/605.1.15', 0)).toBe('mac')
})
it('카카오톡 안의 브라우저를 알아본다', () => {
  expect(isKakao('Mozilla/5.0 (Linux; Android 15; wv) Chrome/143.0.0.0 Mobile Safari/537.36;KAKAOTALK 2610650')).toBe(true)
  expect(isKakao('Mozilla/5.0 (Linux; Android 10; K) Chrome/143.0.0.0 Mobile Safari/537.36')).toBe(false)
})
