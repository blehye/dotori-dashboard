import { expect, it } from 'vitest'
import { describeDevice } from '../app/utils/device'
import { byStatus, isFresh } from '../app/utils/feedback'
import type { Feedback } from '../app/utils/types'

const f = (x: Partial<Feedback>): Feedback => ({ id: 'f', user_id: 'u', username: 'dotori', kind: 'wish', body: '내용', screen: '홈', device: '맥', status: 'new', reply: null, created_at: '2026-12-01T00:00:00Z', ...x })

it('답이나 상태를 남기지 않은 의견만 새 의견으로 센다', () => {
  expect(isFresh(f({}))).toBe(true)
  expect(isFresh(f({ reply: '볼게요' }))).toBe(false)
  expect(isFresh(f({ status: 'doing' }))).toBe(false)
})
it('접수, 진행 중, 완료 순서로 놓고 새 의견부터 보여준다', () => {
  const list = [f({ id: 'done', status: 'done', created_at: '2026-12-09T00:00:00Z' }), f({ id: 'old' }), f({ id: 'doing', status: 'doing' }), f({ id: 'recent', created_at: '2026-12-05T00:00:00Z' })]
  expect(byStatus(list).map(x => x.id)).toEqual(['recent', 'old', 'doing', 'done'])
})
it('기기와 브라우저를 알아본다', () => {
  const of = (ua: string, touch = 0, installed = false) => describeDevice(ua, touch, installed, 390, 844)
  expect(of('Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) Version/26.0 Mobile/15E148 Safari/604.1', 5, true)).toBe('아이폰, Safari, 앱으로 열기, 390×844')
  expect(of('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Version/26.0 Safari/605.1.15', 5)).toBe('아이패드, Safari, 390×844')
  expect(of('Mozilla/5.0 (Linux; Android 10; K) SamsungBrowser/29.0 Chrome/136.0.0.0 Mobile Safari/537.36', 5)).toBe('안드로이드, 삼성 인터넷, 390×844')
  expect(of('Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/143.0.0.0 Safari/537.36 Edg/143.0.0.0')).toBe('윈도우, Edge, 390×844')
  expect(of('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Chrome/143.0.0.0 Safari/537.36')).toBe('맥, Chrome, 390×844')
})
