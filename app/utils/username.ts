// Supabase 는 이메일로만 계정을 구분해서, 아이디를 메일이 갈 수 없는 주소로 바꿔 보낸다.
const DOMAIN = '@id.dotori.invalid'

/** 아이디로 쓸 수 없으면 이유를 돌려준다. */
export function usernameProblem(id: string): string | null {
  if (id.length < 5) return '아이디는 5자 이상으로 정해 주세요'
  if (id.length > 20) return '아이디는 20자까지 쓸 수 있어요'
  return /^[a-z0-9_]+$/.test(id) ? null : '아이디는 영문, 숫자, 밑줄(_)만 쓸 수 있어요'
}
/** 대소문자는 구분하지 않는다. */
export const cleanUsername = (s: string) => s.trim().toLowerCase()
/** 이메일로 만든 계정은 이메일 그대로 로그인한다. */
export const toLoginEmail = (s: string) => s.includes('@') ? s.trim() : cleanUsername(s) + DOMAIN
