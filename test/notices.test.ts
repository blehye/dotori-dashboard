import { describe, expect, it } from 'vitest'
import { fromLh, fromMyhome, fromShRss, isOpen, isSpecial, mergeNotices, readPeriod, toDate, typeOf } from '../shared/notices'

describe('접수 기간 읽기', () => {
  const p = '2026-12-21'
  it('흔한 표기를 읽는다', () => {
    expect(readPeriod('■ 청약접수 기간 : 2026. 12. 28.(월) 10:00 ~ 2026. 12. 30.(수) 17:00', p)).toEqual({ opens: '2026-12-28', closes: '2026-12-30' })
    expect(readPeriod('신청기간: 2026년 12월 28일(월) ~ 12월 30일(수)', p)).toEqual({ opens: '2026-12-28', closes: '2026-12-30' })
    expect(readPeriod("접수기간 '26.12.28.~12.30.", p)).toEqual({ opens: '2026-12-28', closes: '2026-12-30' })
  })
  it('해를 넘기는 기간을 읽는다', () =>
    expect(readPeriod('접수기간 : 2026.12.29 ~ 1.4', p)).toEqual({ opens: '2026-12-29', closes: '2027-01-04' }))
  it('기간이 여러 개면 고르지 않는다', () =>
    expect(readPeriod('1순위 접수기간 2027.1.4 ~ 1.5, 2순위 접수기간 2027.1.6 ~ 1.7', p)).toBeNull())
  it('말이 안 되는 날짜는 버린다', () => {
    expect(readPeriod('접수기간 2026.13.40 ~ 2026.14.1', p)).toBeNull()
    expect(readPeriod('접수기간 2020.1.1 ~ 2020.1.3', p)).toBeNull()
    expect(readPeriod('임대기간 2026.12.28 ~ 2026.12.30', p)).toBeNull()
  })
})
describe('분류', () => {
  it('유형', () => {
    expect(typeOf('2026년 2차 청년안심주택 입주자 모집공고')).toBe('청년안심주택')
    expect(typeOf('청년 매입임대주택 모집')).toBe('매입임대')
    expect(typeOf('알 수 없음', '국민임대')).toBe('국민임대')
  })
  it('대상이 정해진 공고', () => {
    expect(isSpecial('신혼·신생아 매입임대주택 모집공고')).toBe(true)
    expect(isSpecial('청년·신혼부부 매입임대주택 모집공고')).toBe(false)
    expect(isSpecial('자립준비청년 매입임대주택 우선공급')).toBe(true)
    expect(isSpecial('행복주택 입주자 모집공고')).toBe(false)
  })
  it('날짜', () => {
    expect(toDate('20261224')).toBe('2026-12-24')
    expect(toDate('2026.12.24')).toBe('2026-12-24')
    expect(toDate('')).toBeNull()
  })
})
describe('기관별 변환', () => {
  const lh = { PAN_NM: '[정정공고]수원당수 행복주택 입주자 모집공고', CNP_CD_NM: '경기도', AIS_TP_CD_NM: '행복주택', PAN_SS: '공고중', PAN_NT_ST_DT: '2026.12.10', CLSG_DT: '2027.01.05', DTL_URL: 'https://apply.lh.or.kr/x' }
  it('LH: 수도권이 아니거나 마감된 공고는 뺀다', () => {
    expect(fromLh([lh, { ...lh, CNP_CD_NM: '부산광역시' }, { ...lh, PAN_SS: '접수마감' }])).toHaveLength(1)
  })
  const mh = { pblancId: '1', pblancNm: '수원당수 행복주택 입주자 모집공고', brtcNm: '경기도', suplyInsttNm: 'LH', beginDe: '20270102', endDe: '20270105', rcritPblancDe: '20261210', url: 'https://www.myhome.go.kr/x' }
  it('마이홈: 주택별 줄을 묶고 가장 낮은 값을 쓴다', () => {
    const [n, ...rest] = fromMyhome([{ ...mh, signguNm: '수원시', rentGtn: 40000000, mtRntchrg: 200000 }, { ...mh, signguNm: '용인시', rentGtn: '30000000', mtRntchrg: 0 }])
    expect(rest).toHaveLength(0)
    expect(n).toMatchObject({ deposit: 30000000, rent: 200000, areas: ['수원시', '용인시'], closes: '2027-01-05' })
  })
  it('같은 공고는 합치고 LH 링크를 쓴다', () => {
    const m = mergeNotices([...fromLh([lh]), ...fromMyhome([{ ...mh, signguNm: '수원시', rentGtn: 1, mtRntchrg: 1 }])])
    expect(m).toHaveLength(1)
    expect(m[0]).toMatchObject({ url: 'https://apply.lh.or.kr/x', opens: '2027-01-02', deposit: 1, sources: ['LH', '마이홈'] })
  })
  it('한 기관이 같은 제목으로 올린 공고는 합치지 않는다', () => {
    const later = { ...lh, PAN_NT_ST_DT: '2026.12.12', DTL_URL: 'https://apply.lh.or.kr/y' }
    expect(mergeNotices(fromLh([lh, later]))).toHaveLength(2)
    expect(mergeNotices([...fromLh([lh]), ...fromMyhome([{ ...mh, rcritPblancDe: '20260810' }])])).toHaveLength(2)
  })
  const item = (t: string, body = '') => `<item><title>${t}</title><link>http://www.i-sh.co.kr/main/a/view.do?seq=1&amp;x=2</link><content:encoded>&lt;p&gt;${body}&lt;/p&gt;</content:encoded><pubDate>Mon, 21 Dec 2026 16:04:22 GMT</pubDate></item>`
  it('SH: 입주자 모집 공고만 남긴다', () => {
    const l = fromShRss('<rss>' + item('마포구 청년 매입임대주택 입주자 모집공고', '접수기간 : 2026.12.28.(월) ~ 2026.12.30.(수)')
      + item('2026년 2차 청년안심주택 당첨자 발표') + item('단지 내 상가 입점자 모집공고') + item('감리 용역 입찰') + '</rss>')
    expect(l).toHaveLength(1)
    expect(l[0]).toMatchObject({ posted: '2026-12-22', closes: '2026-12-30', areas: ['마포구'], url: 'https://www.i-sh.co.kr/main/a/view.do?seq=1&x=2' })
  })
  it('오래된 공고는 열린 것으로 보지 않는다', () => {
    const n = fromShRss('<rss>' + item('행복주택 입주자 모집공고') + '</rss>')[0]!
    expect(isOpen(n, '2027-01-10')).toBe(true)
    expect(isOpen(n, '2027-03-10')).toBe(false)
    expect(isOpen({ ...n, closes: '2026-12-22' }, '2026-12-22')).toBe(true)
  })
})
