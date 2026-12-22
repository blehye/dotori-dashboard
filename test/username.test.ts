import { expect, it } from 'vitest'
import { cleanUsername, toLoginEmail, usernameProblem } from '../app/utils/username'

it('아이디 규칙', () => {
  expect(usernameProblem('abcd')).toContain('5자')
  expect(usernameProblem('dotori_1')).toBeNull()
  expect(usernameProblem('도토리도토리')).toContain('영문')
  expect(usernameProblem('a'.repeat(21))).toContain('20자')
})
it('아이디는 대소문자를 구분하지 않고, 이메일 계정은 그대로 쓴다', () => {
  expect(toLoginEmail(cleanUsername(' Dotori '))).toBe('dotori@id.dotori.invalid')
  expect(toLoginEmail(' me@example.com ')).toBe('me@example.com')
})
